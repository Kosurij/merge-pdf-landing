import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { languages, locales, localPath } from '../src/i18n/locale.ts'

const facts = {
  privacy: /Kobaltstack LLC|Monetize\.software|Freemius|Amplitude|1\.9\.4|1\.7|GPS|Webvisor|24|CCPA|13/g,
  terms: /Kobaltstack LLC|12|60/g,
  refund: /Kobaltstack LLC|14|2/g,
}

function policy(path) {
  const { document } = parseHTML(readFileSync('dist' + path + 'index.html', 'utf8'))
  const main = document.querySelector('main.policy-page')
  assert.ok(main, path)
  const title = main.querySelector('h1').textContent.trim()
  assert.equal(document.title, title + ' | Combine PDF', path)
  return {
    title,
    description: document.querySelector('meta[name=description]').content,
    date: main.querySelector('.date').textContent.trim(),
    structure: [...main.querySelectorAll('h2,h3,p,li')].map(el => el.localName),
    links: [...main.querySelectorAll('a')].map(el => el.getAttribute('href')),
    copy: [...main.querySelectorAll('p:not(.date),li')].map(el => el.textContent.trim()),
  }
}

for (const [slug, pattern] of Object.entries(facts)) {
  test(slug + ' translations retain the policy date, sections, links and material facts', () => {
    const path = '/legal/' + slug + '/'
    const english = policy(path)
    const updated = new Date(english.date.replace('Last updated ', '') + ' UTC')
    for (const locale of locales.filter(key => key !== 'en')) {
      const url = localPath(path, locale)
      const page = policy(url)
      const date = updated.toLocaleDateString(languages[locale].tag, { dateStyle: 'long', timeZone: 'UTC' })
      assert.ok(page.date.endsWith(locale === 'fr' ? date.replace(/^1 /, '1er ') : date), url)
      assert.doesNotMatch(page.date, /Last updated/, url)
      assert.notEqual(page.title, english.title, url)
      assert.notEqual(page.description, english.description, url)
      assert.deepEqual(page.structure, english.structure, url)
      assert.deepEqual(page.links, english.links.map(link => link.startsWith('/') ? localPath(link, locale) : link), url)
      for (const [index, block] of page.copy.entries()) {
        const label = url + ' block ' + index
        const original = english.copy[index]
        assert.ok(block, label)
        assert.notEqual(block, original, label)
        assert.deepEqual((block.match(pattern) ?? []).sort(), (original.match(pattern) ?? []).sort(), label)
      }
    }
  })
}
