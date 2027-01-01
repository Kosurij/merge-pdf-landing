import { locales, languages, localPath } from '../src/i18n/locale.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { parseHTML } from 'linkedom'

// Each import represents a fresh tab. Only first-party storage survives a navigation.
let tab = 0
const key = 'combinepdf:last-store-click'
const memory = new Map()
const storage = {
  getItem: name => memory.get(name) ?? null,
  setItem: (name, value) => memory.set(name, value),
  removeItem: name => memory.delete(name),
}
const origin = 'https://combinepdf.now'

async function open(path, { lang = 'en', host = origin, id = 123, navigation = 'navigate', referrer = '', blocked = false } = {}) {
  const { document, Element, Event } = parseHTML(`<html lang="${lang}"><head></head><body data-counter="${id}">
    <a data-placement="hero"><span>Install</span></a>
    <a data-placement="footer">Install</a>
    <a data-tutorial>Video</a>
    <a data-placement="limit">Limit</a>
    <a data-placement="guide">Guide</a>
  </body></html>`)
  document.referrer = referrer
  Object.assign(globalThis, { document, Element, window: {}, location: new URL(path, host) })
  Object.defineProperties(globalThis, {
    localStorage: { configurable: true, get() {
      if (blocked) throw new Error('Storage disabled')
      return storage
    } },
    performance: { configurable: true, value: { getEntriesByType: () => [{ type: navigation }] } },
  })
  const analytics = await import(`../src/analytics.ts?tab=${++tab}`)
  analytics.startAnalytics()
  return {
    click(selector, button = 0) {
      const event = new Event(button ? 'auxclick' : 'click', { bubbles: true })
      event.button = button
      document.querySelector(selector).dispatchEvent(event)
    },
    goals: () => (window.ym?.a ?? []).filter(call => call[1] === 'reachGoal').map(call => call.slice(2)),
    track: analytics.track,
  }
}

test('store clicks and example events share the page and language', async () => {
  memory.clear()
  const home = await open('/')
  assert.equal(document.querySelector('script').src, 'https://mc.yandex.ru/metrika/tag.js?id=123')
  assert.equal(window.ym.a[0][2].webvisor, true)
  home.click('span')
  home.click('[data-placement="footer"]', 2)
  home.click('[data-placement="footer"]', 1)
  home.click('[data-tutorial]')
  home.track('sample_page', { page_number: 2 })
  const params = { locale: 'en', page: 'home' }
  assert.deepEqual(home.goals(), [
    ['cws_install_click', { ...params, placement: 'hero' }],
    ['cws_install_click', { ...params, placement: 'footer' }],
    ['video_click', params],
    ['sample_page', { ...params, page_number: 2 }],
  ])
})

test('only the last click gets credit, once, on a fresh external welcome navigation', async () => {
  memory.clear()
  const home = await open('/')
  home.click('span')
  home.click('[data-placement="footer"]')
  assert.deepEqual(Object.keys(JSON.parse(memory.get(key))).sort(), ['at', 'locale', 'page', 'placement'])
  const params = { locale: 'en', page: 'welcome' }
  const welcome = ['welcome_open', params]
  assert.deepEqual((await open('/welcome/', { navigation: 'reload' })).goals(), [])
  assert.deepEqual((await open('/welcome/', { referrer: origin + '/' })).goals(), [welcome])
  assert.deepEqual((await open('/welcome')).goals(), [
    welcome, ['cws_welcome_24h', { ...params, placement: 'footer', source_page: 'home', source_locale: 'en' }],
  ])
  assert.equal(memory.size, 0)
  assert.deepEqual((await open('/welcome/')).goals(), [welcome])
})

test('a translated welcome keeps its own language and consumes the original language once', async () => {
  memory.clear()
  const guide = await open('/ko/guides/split-pdf/', { lang: 'ko' })
  guide.click('[data-placement="guide"]')
  const welcome = await open('/pt-br/welcome/', { lang: 'pt-BR' })
  assert.deepEqual(welcome.goals().at(-1), ['cws_welcome_24h', {
    locale: 'pt-BR', page: 'welcome', source_page: 'split_pdf', placement: 'guide', source_locale: 'ko',
  }])
  assert.equal(memory.size, 0)
})

test('changing html.lang before a click does not change the source locale', async () => {
  for (const lang of ['ru', 'es']) {
    memory.clear()
    const home = await open('/ko/', { lang: 'ko' })
    document.documentElement.lang = lang
    home.click('span')
    assert.deepEqual(home.goals(), [
      ['cws_install_click', { locale: 'ko', page: 'home', placement: 'hero' }],
    ])
    assert.equal(JSON.parse(memory.get(key)).locale, 'ko')
    const welcome = await open('/welcome/')
    assert.deepEqual(welcome.goals().at(-1), ['cws_welcome_24h', {
      locale: 'en', page: 'welcome', placement: 'hero', source_page: 'home', source_locale: 'ko',
    }])
    assert.equal(memory.size, 0)
  }
})

test('invalid or expired click markers never generate attributed goals', async () => {
  for (const raw of [
    '{',
    JSON.stringify({ at: Date.now() - 86400001, placement: 'hero' }),
    JSON.stringify({ at: Date.now() + 60000, placement: 'hero' }),
    JSON.stringify({ at: Date.now(), placement: 'unknown' }),
    JSON.stringify({ at: Date.now(), placement: 'limit', locale: 'private.pdf' }),
    JSON.stringify({ at: Date.now(), placement: 'limit', page: 'private.pdf' }),
  ]) {
    memory.set(key, raw)
    assert.deepEqual((await open('/welcome/')).goals().map(([name]) => name), ['welcome_open'])
    assert.equal(memory.size, 0)
  }
})

test('preview builds stay silent and blocked storage does not break tracking', async () => {
  memory.clear()
  for (const options of [{ host: 'http://127.0.0.1:4217' }, { host: 'https://preview.example' }, { id: 0 }]) {
    const home = await open('/', options)
    home.click('span')
    home.track('sample_page', { page_number: 1 })
    assert.equal(document.querySelector('script'), null)
    assert.deepEqual(home.goals(), [])
    assert.equal(memory.size, 0)
  }
  const home = await open('/', { blocked: true })
  home.click('span')
  assert.equal(home.goals()[0][0], 'cws_install_click')
  const welcome = await open('/welcome/', { blocked: true })
  assert.deepEqual(welcome.goals().map(([name]) => name), ['welcome_open'])
})

test('each local tool excludes replay and attributes the install prompt without including file data', async () => {
  const sources = {
    'merge-pdf': 'merge_pdf',
    'split-pdf': 'tool_split_pdf',
    'extract-pdf-pages': 'tool_extract_pages',
    'combine-pdf-and-jpg': 'tool_combine_pdf_jpg',
    'jpg-to-pdf': 'tool_jpg_to_pdf',
    'png-to-pdf': 'tool_png_to_pdf',
    'webp-to-pdf': 'tool_webp_to_pdf',
  }
  for (const [slug, source] of Object.entries(sources)) for (const locale of locales) {
    const lang = languages[locale].tag
    for (const ending of ['/', '', '/index.html']) {
      const path = '/tools/' + slug + ending
      memory.clear()
      const tool = await open(localPath(path, locale) + '?file=private.pdf', { lang })
      const init = window.ym.a[0][2]
      for (const flag of ['webvisor', 'clickmap', 'trackLinks']) assert.equal(init[flag], false)
      const goals = ['preview_started', 'preview_succeeded', 'preview_download', 'preview_limit']
      for (const name of goals) tool.track(name)
      tool.click('[data-placement="limit"]')
      const params = { locale: lang, page: source }
      assert.deepEqual(tool.goals(), [
        ...goals.map(name => [name, params]),
        ['cws_install_click', { ...params, placement: 'limit' }],
      ])
      const { at, ...payload } = JSON.parse(memory.get(key))
      assert.ok(Number.isInteger(at))
      assert.deepEqual(payload, { placement: 'limit', page: source, locale: lang })
      assert.deepEqual((await open('/welcome/')).goals().at(-1), [
        'cws_welcome_24h', { locale: 'en', page: 'welcome', placement: 'limit', source_page: source, source_locale: lang },
      ])
    }
  }
})

test('guides share goals without losing the installation source', async () => {
  memory.clear()
  const guide = await open('/guides/split-pdf/')
  assert.equal(window.ym.a[0][2].webvisor, true)
  guide.click('[data-placement="guide"]')
  assert.equal(guide.goals()[0][1].page, 'split_pdf')
  assert.equal((await open('/welcome/')).goals().at(-1)[1].source_page, 'split_pdf')
})
