import { pageLimit } from './files.ts'
import type { PickerMessages } from '../i18n/picker.ts'
import { fill, type pickerFormatter } from '../i18n/pickerText.ts'

export function setupSelection(root: HTMLElement, onLimit: () => void, text: PickerMessages, format: ReturnType<typeof pickerFormatter>) {
  const copy = text.selection!
  const pages = root.querySelectorAll<HTMLButtonElement>('#page-options button')
  const previous = root.querySelector<HTMLButtonElement>('#previous-pages')!
  const next = root.querySelector<HTMLButtonElement>('#next-pages')!
  const jump = root.querySelector<HTMLInputElement>('#page-number')!
  const range = root.querySelector<HTMLElement>('#page-range')!
  const summary = root.querySelector<HTMLElement>('#selected-pages')!
  const clear = root.querySelector<HTMLButtonElement>('#clear-pages')!
  const submit = root.querySelector<HTMLButtonElement>('#extract-pages')!
  const options = root.querySelector<HTMLElement>('#page-options')!
  const note = root.querySelector<HTMLElement>('#preview-status')!
  const selected = new Set<number>()
  let previews: ReturnType<typeof import('./previews').openPreviews> | undefined
  let session = 0
  let renderId = 0
  let sample = false
  let total = 0
  let start = 1

  function numbers() {
    return [...selected].sort((a, b) => a - b)
  }

  function draw() {
    const end = Math.min(start + pages.length - 1, total)
    previous.disabled = start === 1
    next.disabled = end === total
    range.textContent = total === 0 ? '' : total === 1 ? format.count(text.pageCount, 1)
      : fill(copy.range, { start: format.index(start), end: format.index(end), total: format.number(total) })
    pages.forEach((button, index) => {
      const number = start + index
      button.hidden = number > total
      const n = format.index(number)
      button.querySelector('.number')!.textContent = n
      button.setAttribute('aria-label', fill(copy.label, { n }))
      button.setAttribute('aria-pressed', String(selected.has(number)))
    })
    clear.hidden = !selected.size
    submit.disabled = !selected.size
    summary.textContent = selected.size
      ? fill(format.plural(copy.selected, selected.size), { pages: numbers().map(format.index).join(text.separator) })
      : sample ? copy.sample : copy.hint
  }

  function clearSheets() {
    for (const sheet of options.querySelectorAll('.sheet')) sheet.replaceChildren()
  }

  async function render() {
    const id = ++renderId
    const current = previews
    clearSheets()
    if (!current) return
    try {
      await current.draw([...pages].filter(button => !button.hidden), start)
    } catch {
      if (current !== previews || id !== renderId) return
      fallback()
    }
  }

  function fallback() {
    previews?.close()
    previews = undefined
    clearSheets()
    options.classList.add('numbers-only')
    note.textContent = copy.fallback
  }

  function reset() {
    session++
    previews?.close()
    previews = undefined
    clearSheets()
    selected.clear()
    total = 0
    jump.value = ''
    jump.setCustomValidity('')
    jump.removeAttribute('max')
    note.textContent = range.textContent = summary.textContent = ''
    for (const button of pages) {
      button.hidden = true
      button.setAttribute('aria-pressed', 'false')
    }
  }

  async function open(count: number, file: File, example: boolean) {
    const current = ++session
    sample = example
    total = count
    start = 1
    selected.clear()
    previous.hidden = next.hidden = total <= pages.length
    root.querySelector<HTMLElement>('#jump')!.hidden = total <= pages.length
    jump.max = String(total)
    jump.value = ''
    options.classList.remove('numbers-only')
    draw()
    try {
      const [{ openPreviews }, data] = await Promise.all([import('./previews'), file.arrayBuffer()])
      if (current !== session) return
      previews = openPreviews(data)
      await render()
    } catch {
      if (current === session) fallback()
    }
  }

  function goTo(number: number) {
    start = Math.floor((number - 1) / pages.length) * pages.length + 1
    jump.value = ''
    draw()
    void render()
    pages[number - start].focus()
  }

  function jumpToPage() {
    jump.setCustomValidity('')
    if (!jump.validity.valid) jump.setCustomValidity(fill(copy.invalidJump, { total: format.index(total) }))
    if (jump.reportValidity()) goTo(jump.valueAsNumber)
  }

  previous.addEventListener('click', () => goTo(start - pages.length))
  next.addEventListener('click', () => goTo(start + pages.length))
  root.querySelector('#jump-to')!.addEventListener('click', jumpToPage)
  jump.addEventListener('input', () => jump.setCustomValidity(''))
  jump.addEventListener('keydown', event => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    jumpToPage()
  })
  pages.forEach((button, index) => button.addEventListener('click', () => {
    const number = start + index
    if (selected.has(number)) selected.delete(number)
    else if (selected.size === pageLimit) return onLimit()
    else selected.add(number)
    draw()
  }))
  clear.addEventListener('click', () => {
    selected.clear()
    draw()
    pages[0].focus()
  })
  return { open, reset, numbers, focus: () => pages[0].focus() }
}
