import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { mergerPath, splitterPath, toolPaths } from '../src/data/paths.ts'
import { languages, locales, localPath } from '../src/i18n/locale.ts'
import { pickerCopy, pickerMessages, pickerStrings } from '../src/i18n/picker.ts'
import { pickerFormatter } from '../src/i18n/pickerText.ts'

const paths = { merge: mergerPath, split: splitterPath, ...toolPaths }
const page = (locale, mode) => parseHTML(readFileSync('dist' + localPath(paths[mode], locale) + 'index.html', 'utf8'))
const pdf = new File([], 'private-file.pdf')
const jpg = new File([], 'photo.JPEG')

test('picker dictionaries have the same keys and placeholders in every language', () => {
  function structure(value) {
    if (typeof value === 'string') {
      assert.ok(value.trim())
      return (value.match(/\{\w+\}/g) ?? []).sort()
    }
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, structure(item)]))
  }
  for (const locale of locales) {
    assert.deepEqual(structure(pickerStrings[locale]), structure(pickerStrings.en), locale)
    for (const mode of Object.keys(paths)) {
      for (const value of Object.values(pickerCopy(locale, mode))) assert.doesNotMatch(value, /\{\w+\}/)
      if (locale !== 'en') assert.notEqual(pickerMessages(locale, mode).errors.format, pickerStrings.en.formats[mode])
    }
  }
})

test('localized totals use the correct singular, plural and number placement', () => {
  const cases = {
    en: ['1 page', '2 pages', '3 PDFs'],
    es: ['1 página', '2 páginas', '3 PDF'],
    ko: ['1페이지', '2페이지', 'PDF 3개'],
    ja: ['1ページ', '2ページ', 'PDF 3個'],
    de: ['1 Seite', '2 Seiten', '3 PDFs'],
    'pt-br': ['1 página', '2 páginas', '3 PDFs'],
    it: ['1 pagina', '2 pagine', '3 PDF'],
    fr: ['1 page', '2 pages', '3 PDF'],
  }
  for (const locale of locales) {
    const { count, index } = pickerFormatter(languages[locale].tag)
    const { pageCount, pdfCount } = pickerStrings[locale].client
    assert.deepEqual([count(pageCount, 1), count(pageCount, 2), count(pdfCount, 3)], cases[locale])
    assert.equal(index(12345), '12345')
  }
  assert.equal(pickerFormatter('de').count(pickerStrings.de.client.pageCount, 12345), '12.345 Seiten')
})

test('each rendered tool embeds its own language, accessible labels and local links', () => {
  for (const locale of locales) {
    const { ui, client, examples } = pickerStrings[locale]
    for (const mode of Object.keys(paths)) {
      const { document } = page(locale, mode)
      const root = document.querySelector('[data-pdf-tool]')
      const get = id => root.querySelector('#' + id)
      const copy = pickerCopy(locale, mode)
      assert.equal(root.dataset.pdfTool, mode)
      assert.deepEqual(JSON.parse(root.dataset.messages), JSON.parse(JSON.stringify(pickerMessages(locale, mode))))
      assert.equal(get('pdf-input').getAttribute('aria-label'), copy.label)
      assert.equal(get('choose-text').textContent, copy.button)
      assert.equal(get('hint').textContent, copy.hint)
      assert.equal(get('demo-control').getAttribute('aria-label'), client.play)
      assert.equal(get('download').textContent, mode === 'split' ? ui.downloadZip : ui.downloadPDF)
      assert.equal(get('reset').textContent, ui.reset)
      assert.equal(get('promotion').querySelector('a').getAttribute('href'), localPath('/#pricing', locale))
      for (const link of root.querySelectorAll('.formats a')) {
        const path = link.getAttribute('href')
        assert.equal(path, localPath(path, locale))
      }
      if (mode === 'extract') {
        assert.equal(get('sample').textContent, ui.sample)
        if (locale !== 'en') assert.equal(get('sample').dataset.file, '/examples/' + locale + '/monthly-report.pdf')
        assert.equal(get('page-number').getAttribute('aria-label'), ui.jump)
        assert.equal(get('page-options').getAttribute('aria-label'), ui.choosePages)
      }
      if (mode === 'combine') {
        assert.deepEqual([...document.querySelectorAll('#order img')].map(img => img.alt), [examples.expenses, examples.courier, examples.supplies])
      }
      if (mode === 'webp') {
        assert.deepEqual([...document.querySelectorAll('#convert button')].map(button => button.textContent), [examples.landscape, examples.portrait, examples.square])
      }
    }
  }
})

// Exercise the shared browser script against the same DOM structure with a
// different language payload. Worker replies are synthetic and never read files.
async function picker(locale, mode) {
  const { window } = page('en', mode)
  const { document, Event } = window
  let worker
  class Worker {
    constructor() { worker = this }
    postMessage() {}
    terminate() {}
  }
  Object.assign(globalThis, { document, window, location: new URL('http://localhost' + paths[mode]), Worker })
  const { setupPicker } = await import('../src/merge/picker.ts')
  const root = document.querySelector('[data-pdf-tool]')
  document.documentElement.lang = languages[locale].tag
  root.dataset.messages = JSON.stringify(pickerMessages(locale, mode))
  // linkedom doesn't implement the browser's constraint validation API.
  const jump = root.querySelector('#page-number')
  if (jump) jump.setCustomValidity = message => { jump.validationMessage = message }
  setupPicker(root)
  const get = id => document.getElementById(id)
  function choose(...files) {
    get('pdf-input').files = files
    get('pdf-input').dispatchEvent(new Event('change'))
  }
  return { document, get, choose, reply: data => worker.onmessage({ data }), Event }
}

test('Spanish pair prompts, playback controls and worker failures follow the selected language', async () => {
  const { document, get, choose, reply, Event } = await picker('es', 'merge')
  choose(jpg)
  assert.equal(get('notice').textContent, pickerStrings.es.formats.merge)
  choose(pdf)
  assert.equal(get('choose-text').textContent, 'Elegir el segundo PDF')
  const video = document.querySelector('#demo-control video')
  for (const state of ['play', 'pause']) {
    video.dispatchEvent(new Event(state))
    assert.equal(get('demo-control').getAttribute('aria-label'), pickerStrings.es.client[state === 'play' ? 'pause' : 'play'])
  }
  choose(pdf)
  get('swap').click()
  assert.equal(get('notice').textContent, pickerStrings.es.client.swapped)
  get('merge').click()
  reply({ error: 'protected', position: 2 })
  assert.match(get('notice').textContent, /^El PDF 2 está protegido\./)
  assert.ok(!get('notice').textContent.includes(pdf.name))
})

test('Korean selection, sorted page summary and result counts stay localized', async () => {
  const { document, get, choose, reply } = await picker('ko', 'extract')
  choose(pdf)
  assert.equal(get('progress').textContent, pickerStrings.ko.client.reading)
  reply({ count: 15 })
  assert.equal(get('page-range').textContent, '전체 15페이지 중 1~8페이지')
  const pages = document.querySelectorAll('#page-options button')
  assert.equal(pages[4].getAttribute('aria-label'), '5페이지')
  pages[4].click()
  pages[1].click()
  assert.equal(get('selected-pages').textContent, '2, 5페이지 → PDF 1개')
  pages[0].click()
  assert.equal(get('limit').hidden, false)
  get('back').click()
  get('extract-pages').click()
  reply({ pdf: new Blob(), pages: 2 })
  assert.equal(get('page-total').textContent, '2페이지')
  get('reset').click()
  assert.equal(get('page-total').textContent, '')
})

test('removing a PDF clears the page jump error before the next document opens', async () => {
  const { get, choose, reply } = await picker('es', 'extract')
  choose(pdf)
  reply({ count: 15 })
  const jump = get('page-number')
  jump.value = '20'
  jump.validity = { valid: false }
  jump.reportValidity = () => false
  get('jump-to').click()
  assert.equal(jump.validationMessage, pickerStrings.es.selection.invalidJump.replace('{total}', '15'))
  get('files').querySelector('button').click()
  assert.equal(jump.validationMessage, '')
  choose(new File([], 'second.pdf'))
  reply({ count: 30 })
  assert.equal(jump.max, '30')
  assert.equal(jump.validationMessage, '')
})

test('Japanese split ranges support local list separators and invalid interval messages', async () => {
  const { get, choose, reply, Event } = await picker('ja', 'split')
  choose(pdf)
  const input = get('interval')
  input.valueAsNumber = 1
  reply({ count: 13 })
  input.valueAsNumber = 13
  input.dispatchEvent(new Event('input'))
  assert.equal(get('ranges').textContent, '全13ページです。1から12までの整数を入力してください。')
  assert.equal(get('split').disabled, true)
  input.valueAsNumber = 3
  input.dispatchEvent(new Event('input'))
  assert.equal(get('ranges').textContent, '13ページ → PDF 5個 · 1–3、4–6、7–9、10–12、13')
  get('reset').click()
})
