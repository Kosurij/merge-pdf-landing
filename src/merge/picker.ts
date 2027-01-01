import { track } from '../analytics.ts'
import type { MergeResult } from './merge'

export function setupPicker(root: HTMLElement) {
  const get = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!
  const input = get<HTMLInputElement>('pdf-input')
  const rows = [...root.querySelectorAll<HTMLLIElement>('#files li')]
  const zone = get('drop-area')
  const status = get('notice')
  const files: File[] = []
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
    status.textContent = ''
  }

  function select() {
    show('select')
    const count = files.length
    get('empty').toggleAttribute('hidden', count > 0)
    get('files').hidden = count === 0
    get('pair-actions').hidden = count !== 2
    get('picker').hidden = count === 2
    get('choose-text').textContent = count ? 'Choose second PDF' : 'Choose PDF files'
    get('hint').textContent = count ? 'or drop your second PDF here' : 'or drop two PDFs here'
    rows.forEach((row, i) => {
      row.hidden = !files[i]
      row.querySelector('bdi')!.textContent = files[i]?.name ?? ''
    })
  }

  function showLimit() {
    show('limit')
    get('limit-title').focus()
    track('preview_limit')
  }

  function add(incoming: FileList) {
    if (!incoming.length || get('select').hidden) return
    if (files.length + incoming.length > 2) return showLimit()
    if (Array.from(incoming).some(file => !/\.pdf$/i.test(file.name) && file.type !== 'application/pdf')) {
      status.textContent = 'Choose PDF files here. To include a JPG, PNG or WebP, use the Chrome extension.'
      return
    }
    files.push(...incoming)
    select()
    get(files.length === 2 ? 'merge' : 'choose').focus()
  }

  function reset() {
    stop()
    if (result) URL.revokeObjectURL(result)
    result = undefined
    files.length = 0
    input.value = ''
    select()
  }

  function failed(message: string) {
    stop()
    select()
    status.textContent = message
    status.focus()
  }

  function finish(data: MergeResult) {
    if ('error' in data) {
      const file = data.position ? 'PDF ' + data.position : 'The document'
      const messages = {
        count: 'Choose two PDFs to merge.',
        protected: file + ' is protected. Choose a PDF that opens without a password or access restrictions.',
        form: file + ' contains interactive fields. Choose a regular PDF to avoid losing form data or signatures.',
        invalid: file + ' could not be read. Check that it opens in a PDF viewer, then replace it.',
      }
      failed(messages[data.error])
      return
    }
    stop()
    result = URL.createObjectURL(data.pdf)
    files.length = 0
    for (const row of rows) row.querySelector('bdi')!.textContent = ''
    get('page-total').textContent = data.pages + ' pages'
    show('ready')
    get('download').focus()
    track('preview_succeeded')
  }

  get('merge').addEventListener('click', () => {
    if (files.length !== 2 || worker) return
    show('busy')
    get('cancel').focus()
    track('preview_started')
    const onError = () => failed('Could not start the PDF merger. Reload this page and try again.')
    try {
      // The PDF library is fetched only when the visitor requests a merge.
      worker = new Worker(new URL('./merge.worker.ts', import.meta.url), { type: 'module' })
      worker.onmessage = (event: MessageEvent<MergeResult>) => finish(event.data)
      worker.onerror = onError
      worker.onmessageerror = onError
      worker.postMessage(files)
      timer = window.setTimeout(() => failed('The merge took too long. Try smaller documents.'), 90000)
    } catch { onError() }
  })

  get('download').addEventListener('click', () => {
    if (!result) return
    const download = document.createElement('a')
    download.download = 'Combined.pdf'
    download.href = result
    download.click()
    track('preview_download')
  })

  get('choose').addEventListener('click', () => input.click())
  get('more').addEventListener('click', showLimit)
  input.addEventListener('change', () => {
    if (input.files) add(input.files)
    input.value = ''
  })
  rows.forEach((row, i) => row.querySelector('button')!.addEventListener('click', () => {
    files.splice(i, 1)
    select()
    get('choose').focus()
  }))
  get('swap').addEventListener('click', () => {
    files.reverse()
    select()
    status.textContent = 'File order reversed.'
  })
  for (const button of ['back', 'cancel']) {
    get(button).addEventListener('click', () => {
      stop()
      select()
      get(files.length === 2 ? 'merge' : 'choose').focus()
    })
  }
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
