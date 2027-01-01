import { setupDemo } from './demo.ts'
import { track } from '../analytics.ts'
import { fileRules, isConverter, nextInput, validTypes, type Mode } from './files.ts'
import { setupSelection } from './selection.ts'
import type { Request, Result } from './pdf.worker'

const formatMessages = {
  merge: 'Choose two PDF files. For photos, use Combine PDF and JPG or the Chrome extension.',
  split: 'Choose one PDF to split.',
  extract: 'Choose one PDF to extract pages from.',
  combine: 'Choose one PDF and one JPG or JPEG photo. For two PDFs, use Merge PDF.',
  webp: 'Choose one still WebP image.',
  jpeg: 'Choose one JPG or JPEG photo.',
  png: 'Choose one still PNG image.',
}

export function setupPicker(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
  const input = get<HTMLInputElement>('pdf-input')
  const rows = [...root.querySelectorAll<HTMLLIElement>('#files li')]
  const zone = get('drop-area')
  const status = get('notice')
  const mode = root.dataset.pdfTool as Mode
  const split = mode === 'split'
  const inspectPages = split || mode === 'extract'
  const { count: maxFiles, output } = fileRules[mode]
  const selection = mode === 'extract' ? setupSelection(root, showLimit) : undefined
  const preview = get<HTMLImageElement>('image-preview')
  const interval = get<HTMLInputElement>('interval')
  const showDemo = setupDemo(get('promotion'))
  const files: File[] = []
  let total = 0
  let worker: Worker | undefined
  let timer: number | undefined
  let result: string | undefined
  let example = false
  let sampleRequest: AbortController | undefined

  function trackTool(goal: 'preview_limit' | 'preview_started' | 'preview_succeeded' | 'preview_download') {
    track(goal, example ? { example: true } : {})
  }

  function stop() {
    sampleRequest?.abort()
    sampleRequest = undefined
    window.clearTimeout(timer)
    worker?.terminate()
    worker = undefined
  }

  function show(state: 'select' | 'limit' | 'busy' | 'ready') {
    for (const id of ['select', 'limit', 'busy', 'ready']) get(id).hidden = state !== id
    get('promotion').hidden = state === 'limit' || state === 'busy'
    get('offer').hidden = state === 'ready'
    get('after-merge').hidden = state !== 'ready'
    const selected = state === 'ready' || (state === 'select' && files.length > 0)
    zone.classList.toggle('compact', selected)
    showDemo(selected)
    status.textContent = ''
  }

  function select() {
    show('select')
    const count = files.length
    get('empty').toggleAttribute('hidden', count > 0)
    get('files').hidden = count === 0
    get('picker').hidden = count === maxFiles
    if (split) {
      get('interval-actions').hidden = !count
    } else if (selection) {
      get('page-actions').hidden = !count
    } else if (mode === 'merge' || mode === 'combine') {
      get('pair-actions').hidden = count !== 2
      const next = nextInput(mode, files[0])
      input.accept = next.accept
      get('choose-text').textContent = next.button
      get('hint').textContent = next.hint
    }
    rows.forEach((row, i) => {
      row.hidden = !files[i]
      row.querySelector('bdi')!.textContent = files[i]?.name ?? ''
    })
  }

  function updateRanges() {
    const size = interval.valueAsNumber
    const invalid = !Number.isSafeInteger(size) || size < 1 || size >= total
    get<HTMLButtonElement>('split').disabled = invalid
    interval.setAttribute('aria-invalid', String(invalid))
    if (invalid) {
      get('ranges').textContent = 'For ' + total + ' pages, enter a whole number from 1 to ' + (total - 1) + '.'
      return
    }
    const count = Math.ceil(total / size)
    const range = (i: number) => {
      const start = i * size + 1
      const end = Math.min(total, start + size - 1)
      return start === end ? String(start) : start + '–' + end
    }
    const ranges = count > 6 ? [range(0), range(1), range(2), '…', range(count - 1)]
      : Array.from({ length: count }, (_, i) => range(i))
    get('ranges').textContent = total + ' pages → ' + count + ' PDFs · ' + ranges.join(', ')
  }

  function showLimit() {
    show('limit')
    get('limit-title').focus()
    trackTool('preview_limit')
  }

  async function loadExample(url: string) {
    const request = new AbortController()
    sampleRequest = request
    get('progress').textContent = 'Opening sample report…'
    show('busy')
    get('cancel').focus()
    try {
      const response = await fetch(url, { signal: request.signal, credentials: 'omit' })
      if (!response.ok) throw new Error()
      const blob = await response.blob()
      if (request !== sampleRequest) return
      sampleRequest = undefined
      example = true
      show('select')
      add([new File([blob], 'Sample report.pdf', { type: 'application/pdf' })])
    } catch {
      if (request === sampleRequest) failed('The sample could not be opened. Try again or choose your own PDF.')
    }
  }

  function add(incoming: FileList | File[]) {
    if (!incoming.length || get('select').hidden) return
    if (files.length + incoming.length > maxFiles) return showLimit()
    if (!validTypes(mode, [...files, ...incoming])) {
      status.textContent = formatMessages[mode]
      status.focus()
      return
    }
    files.push(...incoming)
    if (inspectPages || isConverter(mode)) return run({ mode, files })
    select()
    focusAction()
  }

  function focusAction() {
    if (files.length < maxFiles) get('choose').focus()
    else if (selection) selection.focus()
    else get(split ? 'interval' : 'merge').focus()
  }

  function clearSource() {
    files.length = 0
    for (const row of rows) row.querySelector('bdi')!.textContent = ''
    if (split) {
      interval.value = '1'
      interval.removeAttribute('max')
      get('ranges').textContent = ''
    }
    total = 0
    selection?.reset()
  }

  function reset() {
    stop()
    if (result) URL.revokeObjectURL(result)
    result = undefined
    example = false
    if (preview?.hasAttribute('src')) {
      URL.revokeObjectURL(preview.src)
      preview.removeAttribute('src')
      preview.hidden = true
    }
    input.value = ''
    clearSource()
    get('page-total').textContent = ''
    select()
  }

  function failed(message: string) {
    if (maxFiles === 1) reset()
    else {
      stop()
      select()
    }
    status.textContent = message
    status.focus()
  }

  function finish(data: Result) {
    window.clearTimeout(timer)
    if ('error' in data) {
      const file = 'position' in data && data.position ? 'PDF ' + data.position : 'The document'
      const messages = {
        count: formatMessages[mode],
        format: formatMessages[mode],
        selection: 'Choose one or two different pages from your PDF.',
        image: isConverter(mode) ? 'Could not read this image. ' + formatMessages[mode] : 'Could not read this photo. Choose a valid JPG or JPEG.',
        animated: 'Animated images are not supported. Choose a still image.',
        unsupported: 'This browser cannot convert images locally. Try a recent version of Chrome.',
        protected: file + ' is protected. Choose a PDF that opens without a password or access restrictions.',
        form: file + ' contains interactive fields. Choose a regular PDF to avoid losing form data or signatures.',
        invalid: file + ' could not be read. Check that it opens in a PDF viewer, then replace it.',
        short: 'This PDF has only one page. Choose a PDF with at least two pages.',
        interval: 'Choose a smaller number of pages per file.',
        tooLarge: 'The parts are too large for one ZIP. Try a smaller document or a larger interval.',
      }
      failed(messages[data.error])
      return
    }
    if ('count' in data) {
      total = data.count
      if (selection) void selection.open(total, files[0], example)
      else {
        interval.max = String(total - 1)
        interval.value = '1'
        updateRanges()
      }
      select()
      focusAction()
      return
    }
    stop()
    result = URL.createObjectURL('pdf' in data ? data.pdf : data.zip)
    clearSource()
    if ('preview' in data && data.preview) {
      preview.src = URL.createObjectURL(data.preview)
      preview.hidden = false
    }
    get('page-total').textContent = 'pdf' in data ? data.pages + (data.pages === 1 ? ' page' : ' pages') : data.parts + ' PDFs'
    show('ready')
    get('download').focus()
    trackTool('preview_succeeded')
  }

  function run(request: Request) {
    if (files.length !== maxFiles || !get('busy').hidden) return
    const inspect = inspectPages && 'files' in request
    get('progress').textContent = inspect ? 'Reading page count…' : 'Processing on your device…'
    show('busy')
    get('cancel').focus()
    if (!inspect) trackTool('preview_started')
    const onError = () => failed('Could not process this file. Reload the page and try again.')
    try {
      if (!worker) {
        worker = new Worker(new URL('./pdf.worker.ts', import.meta.url), { type: 'module' })
        const current = worker
        worker.onmessage = (event: MessageEvent<Result>) => {
          if (current === worker) finish(event.data)
        }
        worker.onerror = worker.onmessageerror = () => { if (current === worker) onError() }
      }
      worker.postMessage(request)
      timer = window.setTimeout(() => failed('Processing took too long. Try smaller files.'), 90000)
    } catch { onError() }
  }

  get('download').addEventListener('click', () => {
    if (!result) return
    const download = document.createElement('a')
    download.download = output
    download.href = result
    download.click()
    trackTool('preview_download')
  })

  get('choose').addEventListener('click', () => input.click())
  input.addEventListener('change', () => {
    if (input.files) add(input.files)
    input.value = ''
  })
  rows.forEach((row, i) => row.querySelector('button')!.addEventListener('click', () => {
    if (maxFiles === 1) reset()
    else {
      files.splice(i, 1)
      select()
    }
    get('choose').focus()
  }))
  if (split) {
    interval.addEventListener('input', updateRanges)
    get('split').addEventListener('click', () => {
      if (interval.reportValidity()) run({ mode: 'split', interval: interval.valueAsNumber })
    })
  } else if (selection) {
    const sample = get<HTMLButtonElement>('sample')
    sample.disabled = false
    sample.addEventListener('click', () => loadExample(sample.dataset.file!))
    get('extract-pages').addEventListener('click', () => run({ mode: 'extract', pages: selection.numbers() }))
  } else if (maxFiles === 2) {
    get('merge').addEventListener('click', () => run({ mode, files }))
    get('more').addEventListener('click', showLimit)
    get('swap').addEventListener('click', () => {
      files.reverse()
      select()
      status.textContent = 'File order reversed.'
    })
  }
  get('back').addEventListener('click', () => {
    select()
    focusAction()
  })
  get('cancel').addEventListener('click', () => {
    if (maxFiles === 1) reset()
    else {
      stop()
      select()
    }
    focusAction()
  })
  get('reset').addEventListener('click', () => {
    reset()
    get('choose').focus()
  })

  // Keep the browser from navigating away if a file misses the drop target.
  for (const type of ['dragover', 'drop'] as const) {
    window.addEventListener(type, event => {
      if (event.dataTransfer?.types.includes('Files')) event.preventDefault()
    })
  }
  zone.addEventListener('dragover', event => {
    if (event.dataTransfer?.types.includes('Files') && !get('select').hidden) {
      event.preventDefault()
      zone.classList.add('over')
    }
  })
  zone.addEventListener('dragleave', event => {
    if (!zone.contains(event.relatedTarget as Node | null)) zone.classList.remove('over')
  })
  zone.addEventListener('drop', event => {
    zone.classList.remove('over')
    if (event.dataTransfer) add(event.dataTransfer.files)
  })
  window.addEventListener('pagehide', reset)
  select()
  get<HTMLButtonElement>('choose').disabled = false
}
