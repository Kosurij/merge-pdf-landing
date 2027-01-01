import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import test from 'node:test'
import { parseHTML } from 'linkedom'
import { languages, locales, localeFromPath, localPath, translations } from '../src/i18n/locale.ts'
import { landingPages, placements } from '../src/data/paths.ts'
import { origin } from '../src/data/site.mjs'

const read = file => readFileSync(file, 'utf8')
const dictionary = (locale, name) => JSON.parse(read('src/i18n/' + locale + '/' + name + '.json'))
const text = el => el.textContent.trim().replace(/\s+/g, ' ')
const shape = obj => typeof obj === 'object'
  ? Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, shape(v)]))
  : typeof obj
const manifest = JSON.parse(read('dist/indexnow.json')).pages
const paths = [...Object.keys(landingPages), '/welcome/', '/uninstall/']

test('all released routes are present once in IndexNow and the crawler references', () => {
  const expected = Object.keys(landingPages).flatMap(path => translations(path).map(key => origin + localPath(path, key)))
  assert.deepEqual(Object.keys(manifest).sort(), expected.sort())
  assert.equal(expected.length, 160)
  for (const file of ['llms.txt', 'llms-full.txt']) {
    const content = read('dist/' + file)
    for (const url of expected) assert.ok(content.includes('(' + url + ')'), url)
    assert.doesNotMatch(content, /\[\w+\||\{count\}|\/(?:welcome|uninstall)\//)
  }
})

for (const locale of locales) {
  const { tag, og } = languages[locale]
  test(tag + ' has complete dictionaries, reciprocal alternates and matching visible content', () => {
    for (const name of ['ui', 'meta', 'copy']) {
      const dict = dictionary(locale, name)
      assert.deepEqual(shape(dict), shape(dictionary('en', name)))
    }
    const ui = dictionary(locale, 'ui')
    const copy = dictionary(locale, 'copy')
    const seen = new Set()
    for (const path of paths) {
      const available = translations(path)
      if (!available.includes(locale)) continue
      const route = localPath(path, locale)
      const canonical = origin + route
      const doc = parseHTML(read('dist' + route + 'index.html')).document
      const meta = key => doc.querySelector('meta[name="' + key + '"],meta[property="' + key + '"]').content
      const hidden = !Object.hasOwn(landingPages, path)
      assert.equal(doc.documentElement.lang, tag, route)
      assert.equal(doc.querySelector('link[rel=canonical]').href, canonical)
      assert.equal(meta('og:locale'), og)
      assert.equal(meta('og:url'), canonical)
      assert.equal(meta('twitter:title'), doc.title)
      assert.equal(meta('twitter:description'), meta('description'))
      const alternates = [...doc.querySelectorAll('link[hreflang]')].map(a => [a.getAttribute('hreflang'), a.href])
      const expected = available.map(key => [languages[key].tag, origin + localPath(path, key)])
      assert.deepEqual(alternates, hidden || available.length < 2 ? [] : [...expected, ['x-default', origin + path]], route)
      assert.deepEqual([...doc.querySelectorAll('meta[property="og:locale:alternate"]')].map(m => m.content),
        hidden ? [] : available.filter(key => key !== locale).map(key => languages[key].og), route)
      if (doc.querySelector('.navbar') && available.length > 1) {
        const choices = [...doc.querySelectorAll('.language-list a')]
        assert.deepEqual(choices.map(a => [a.getAttribute('lang'), origin + a.getAttribute('href')]), expected)
        assert.equal(choices.filter(a => a.hasAttribute('aria-current')).length, 1)
        assert.equal(doc.querySelector('.language-list a[aria-current]').getAttribute('href'), route)
      }
      for (const a of doc.querySelectorAll('a[href]')) {
        const url = new URL(a.href, canonical)
        if (url.hostname === 'chromewebstore.google.com') {
          assert.ok(url.pathname.endsWith('/onffhmkpneimffpbjfeedikfielemlcb'))
          assert.equal(url.searchParams.get('hl'), tag)
          assert.deepEqual([...url.searchParams.entries()].filter(([name]) => name.startsWith('utm_')), [
            ['utm_source', 'site'], ['utm_medium', 'referral'], ['utm_campaign', 'install_' + landingPages[path]],
            ['utm_content', a.dataset.placement],
          ])
          assert.ok(placements.includes(a.dataset.placement))
        } else if (url.origin === origin && url.pathname.endsWith('/') && !a.closest('.language-list')) {
          assert.equal(localeFromPath(url.pathname), locale, route + ' → ' + a.href)
        }
      }
      if (hidden) {
        assert.match(meta('robots'), /noindex/)
        if (path === '/uninstall/') assert.equal(new URL(doc.querySelector('.ym-hide-content iframe').src).searchParams.get('hl'), tag)
        continue
      }
      assert.ok(!seen.has(meta('description')), route)
      seen.add(meta('description'))
      assert.doesNotMatch(text(doc.querySelector('main')), /\{\w+\}|\[\w+\||\bundefined\b/, route)
      const image = new URL(meta('og:image'))
      assert.equal(image.origin, origin)
      assert.equal(image.href, meta('twitter:image'))
      if (locale !== 'en') assert.equal(image.pathname, '/social/' + locale + '/' + landingPages[path] + '.png')
      const data = readFileSync('dist' + image.pathname)
      assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [1200, 630])
      const graph = JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph']
      const node = type => graph.find(entity => entity['@type'] === type)
      const page = graph.find(entity => entity['@id'] === canonical + '#webpage')
      assert.equal(page.inLanguage, tag, route)
      assert.equal(page.name, doc.title)
      assert.equal(page.description, meta('description'))
      if (path === '/') {
        assert.deepEqual(node('FAQPage').mainEntity.map(q => [q.name, q.acceptedAnswer.text]),
          [...doc.querySelectorAll('#faq details')].map(d => [text(d.querySelector('summary')), text(d.querySelector('p'))]))
        const app = node('SoftwareApplication')
        assert.deepEqual(app.offers.map(o => [o.name, o.price, o.priceCurrency]),
          [...doc.querySelectorAll('#pricing article')].map((e, i) => [text(e.querySelector('h3')), [3.99, 30, 40][i], 'USD']))
        for (const label of app.featureList.slice(0, 2)) assert.ok(copy.panelAlt.includes(label), label)
        assert.equal(app.screenshot, origin + doc.querySelector('#how-it-works img').src)
        assert.equal(new URL(app.installUrl).searchParams.get('hl'), tag)
        assert.deepEqual(node('WebSite').hasPart.map(ref => ref['@id']).sort(),
          Object.keys(landingPages).filter(p => p !== '/' && translations(p).includes(locale))
            .map(p => origin + localPath(p, locale) + '#webpage').sort())
      } else {
        const crumbs = [...doc.querySelectorAll('nav[aria-label="' + ui.breadcrumb + '"] :is(a,[aria-current])')]
        assert.deepEqual(node('BreadcrumbList').itemListElement.map(row => [row.name, row.item]),
          crumbs.map(el => [text(el), origin + (el.getAttribute('href') || route)]), route)
      }
      if (node('HowTo')) {
        const how = node('HowTo')
        assert.equal(how.inLanguage, tag)
        assert.equal(how.name, text(doc.querySelector('#instructions h2, #how-it-works h2')))
        assert.deepEqual(how.step.map(s => s.text), [...doc.querySelectorAll('#instructions li p, #how-it-works li p')].map(text))
      }
      if (node('WebApplication')) {
        assert.equal(node('WebApplication').name, text(doc.querySelector('h1')))
        assert.equal(node('WebApplication').inLanguage, tag)
        assert.equal(node('WebApplication').offers.price, 0)
        const clip = doc.querySelector('video').dataset.src
        assert.ok(existsSync('dist' + clip))
        if (locale !== 'en') assert.ok(clip.startsWith('/examples/' + locale + '/'))
      }
    }
  })
}
