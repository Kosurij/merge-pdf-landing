import { setupDemo } from './demo.ts'
import { track } from '../analytics.ts'
import type { MergeResult } from './merge'
import type { SplitResult } from './split'

export function setupPicker(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
  const input = get<HTMLInputElement>('pdf-input')
  const rows = [...root.querySelectorAll<HTMLLIElement>('#files li')]
  const zone = get('drop-area')
  const status = get('notice')
  const split = root.dataset.pdfTool === 'split'
  const interval = get<HTMLInputElement>('interval')
  const showDemo = setupDemo(get('promotion'))
  const maxFiles = split ? 1 : 2
  const files: File[] = []
  let total = 0
  let worker: Worker | undefined
  let timer: number | undefined
  let result: string | undefined

  function stop() {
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
    } else {
      get('pair-actions').hidden = count !== 2
      get('choose-text').textContent = count ? 'Choose second PDF' : 'Choose PDF files'
      get('hint').textContent = count ? 'or drop your second PDF here' : 'or drop two PDFs here'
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
    track('preview_limit')
  }

  function add(incoming: FileList) {
    if (!incoming.length || get('select').hidden) return
    if (files.length + incoming.length > maxFiles) return showLimit()
    if (Array.from(incoming).some(file => !/\.pdf$/i.test(file.name) && file.type !== 'application/pdf')) {
      status.textContent = 'Choose PDF files here. To include a JPG, PNG or WebP, use the Chrome extension.'
      return
    }
    files.push(...incoming)
    if (split) return run(true)
    select()
    get(files.length === 2 ? 'merge' : 'choose').focus()
  }

  function reset() {
    stop()
    if (result) URL.revokeObjectURL(result)
    result = undefined
    total = 0
    files.length = 0
    input.value = ''
    if (split) {
      interval.value = '1'
      get('ranges').textContent = ''
    }
    get('page-total').textContent = ''
    select()
  }

  function failed(message: string) {
    if (split) reset()
    else {
      stop()
      select()
    }
    status.textContent = message
    status.focus()
  }

  function finish(data: MergeResult | SplitResult) {
    window.clearTimeout(timer)
    if ('error' in data) {
      const file = 'position' in data && data.position ? 'PDF ' + data.position : 'The document'
      const messages = {
        count: split ? 'Choose one PDF to split.' : 'Choose two PDFs to merge.',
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
      interval.max = String(total - 1)
      interval.value = '1'
      updateRanges()
      select()
      interval.focus()
      return
    }
    stop()
    result = URL.createObjectURL('pdf' in data ? data.pdf : data.zip)
    files.length = 0
    for (const row of rows) row.querySelector('bdi')!.textContent = ''
    get('page-total').textContent = 'pdf' in data ? data.pages + ' pages' : data.parts + ' PDFs'
    show('ready')
    get('download').focus()
    track('preview_succeeded')
  }

  function run(inspect = false) {
    if (files.length !== maxFiles || !get('busy').hidden) return
    if (split && !inspect && !interval.reportValidity()) return
    get('progress').textContent = inspect ? 'Reading page count…' : split ? 'Splitting on your device…' : 'Merging on your device…'
    show('busy')
    get('cancel').focus()
    if (!inspect) track('preview_started')
    const onError = () => failed('Could not process this PDF. Reload this page and try again.')
    try {
      // A split reuses the worker that read the page count. The document
      // never crosses back to the main thread.
      if (!worker) {
        worker = split
          ? new Worker(new URL('./split.worker.ts', import.meta.url), { type: 'module' })
          : new Worker(new URL('./merge.worker.ts', import.meta.url), { type: 'module' })
        const current = worker
        worker.onmessage = (event: MessageEvent<MergeResult | SplitResult>) => {
          if (current === worker) finish(event.data)
        }
        worker.onerror = worker.onmessageerror = () => { if (current === worker) onError() }
      }
      worker.postMessage(split && !inspect ? interval.valueAsNumber : files)
      timer = window.setTimeout(() => failed('Processing took too long. Try smaller documents.'), 90000)
    } catch { onError() }
  }

  get(split ? 'split' : 'merge').addEventListener('click', () => run())
  get('download').addEventListener('click', () => {
    if (!result) return
    const download = document.createElement('a')
    download.download = split ? 'Split.zip' : 'Combined.pdf'
    download.href = result
    download.click()
    track('preview_download')
  })

  get('choose').addEventListener('click', () => input.click())
  input.addEventListener('change', () => {
    if (input.files) add(input.files)
    input.value = ''
  })
  rows.forEach((row, i) => row.querySelector('button')!.addEventListener('click', () => {
    if (split) reset()
    else {
      files.splice(i, 1)
      select()
    }
    get('choose').focus()
  }))
  if (split) {
    interval.addEventListener('input', updateRanges)
  } else {
    get('more').addEventListener('click', showLimit)
    get('swap').addEventListener('click', () => {
      files.reverse()
      select()
      status.textContent = 'File order reversed.'
    })
  }
  get('back').addEventListener('click', () => {
    select()
    get(files.length === maxFiles ? (split ? 'interval' : 'merge') : 'choose').focus()
  })
  get('cancel').addEventListener('click', () => {
    if (split) reset()
    else {
      stop()
      select()
    }
    get(split ? 'choose' : 'merge').focus()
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
