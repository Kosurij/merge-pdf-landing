import { pageLimit } from './files.ts'

export function setupSelection(root: HTMLElement, onLimit: () => void) {
  const pages = root.querySelectorAll<HTMLButtonElement>('#page-options button')
  const previous = root.querySelector<HTMLButtonElement>('#previous-pages')!
  const next = root.querySelector<HTMLButtonElement>('#next-pages')!
  const jump = root.querySelector<HTMLInputElement>('#page-number')!
  const range = root.querySelector<HTMLElement>('#page-range')!
  const summary = root.querySelector<HTMLElement>('#selected-pages')!
  const clear = root.querySelector<HTMLButtonElement>('#clear-pages')!
  const submit = root.querySelector<HTMLButtonElement>('#extract-pages')!
  const selected = new Set<number>()
  let total = 0
  let start = 1

  function numbers() {
    return [...selected].sort((a, b) => a - b)
  }

  function draw() {
    const end = Math.min(start + pages.length - 1, total)
    previous.disabled = start === 1
    next.disabled = end === total
    range.textContent = total === 0 ? '' : total === 1 ? '1 page' : 'Pages ' + start + '–' + end + ' of ' + total
    pages.forEach((button, index) => {
      const number = start + index
      button.hidden = number > total
      button.textContent = String(number)
      button.setAttribute('aria-label', 'Page ' + number)
      button.setAttribute('aria-pressed', String(selected.has(number)))
    })
    clear.hidden = !selected.size
    submit.disabled = !selected.size
    summary.textContent = selected.size
      ? (selected.size === 1 ? 'Page ' : 'Pages ') + numbers().join(', ') + ' → 1 PDF'
      : 'Choose up to two pages.'
  }

  function open(count: number) {
    total = count
    start = 1
    selected.clear()
    previous.hidden = next.hidden = total <= pages.length
    root.querySelector<HTMLElement>('#jump')!.hidden = total <= pages.length
    jump.max = String(total)
    jump.value = ''
    draw()
  }

  function goTo(number: number) {
    start = Math.floor((number - 1) / pages.length) * pages.length + 1
    jump.value = ''
    draw()
    pages[number - start].focus()
  }

  function jumpToPage() {
    if (jump.reportValidity()) goTo(jump.valueAsNumber)
  }

  previous.addEventListener('click', () => goTo(start - pages.length))
  next.addEventListener('click', () => goTo(start + pages.length))
  root.querySelector('#jump-to')!.addEventListener('click', jumpToPage)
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
  return { open, numbers, focus: () => pages[0].focus() }
}
