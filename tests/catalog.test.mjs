import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { locales, localPath } from '../src/i18n/locale.ts'
import { mergerPath, splitterPath, toolPaths } from '../src/data/paths.ts'

const paths = {
  merge: mergerPath, split: splitterPath, ...toolPaths,
  addGuide: '/guides/add-pages-to-pdf/',
  splitGuide: '/guides/split-pdf/',
  extractGuide: '/guides/extract-pages-from-pdf/',
}
const dictionary = (locale, file) => JSON.parse(readFileSync(`src/i18n/${locale}/${file}.json`, 'utf8'))
const read = path => parseHTML(readFileSync('dist' + path + 'index.html', 'utf8')).document
const text = el => el.textContent.trim().replace(/\s+/g, ' ')
const actions = {
  merge: ['swap', 'merge', 'downloadPDF'], split: ['split', 'downloadZip'],
  extract: ['go', 'extract', 'downloadPDF'], combine: ['swap', 'combine', 'downloadPDF'],
  jpeg: ['downloadPDF'], png: ['downloadPDF'], webp: ['downloadPDF', 'reset'],
}

for (const locale of locales.filter(key => key !== 'en')) {
  test(`${locale} instructions use the picker’s exact labels and file names`, () => {
    const articles = dictionary(locale, 'articles')
    const { ui } = dictionary(locale, 'picker')
    for (const [mode, labels] of Object.entries(actions)) {
      const steps = articles[mode].steps.map(step => step.description).join(' ')
      for (const label of labels) assert.ok(steps.includes(ui[label]), mode + ' ' + ui[label])
      if (mode === 'merge' || mode === 'combine') assert.match(steps, /Combined\.pdf/)
      if (mode === 'extract') assert.match(steps, /Extracted\.pdf/)
      if (['jpeg', 'png', 'webp'].includes(mode)) assert.match(steps, /Image\.pdf/)
    }
  })

  test(`${locale} tools and guides preserve headings, instructions, links and examples`, () => {
    const articles = dictionary(locale, 'articles')
    for (const [key, path] of Object.entries(paths)) {
      const localized = localPath(path, locale)
      const doc = read(localized)
      const article = articles[key]
      const english = read(path)
      assert.equal(doc.title, article.title, localized)
      assert.equal(doc.querySelector('meta[name=description]').content, article.description, localized)
      assert.equal(text(doc.querySelector('h1')), article.heading ?? [article.lead, article.accent].join(locale === 'ja' ? '' : ' '), localized)
      assert.equal(text(doc.querySelector('#instructions h2')), article.howTo, localized)
      assert.deepEqual([...doc.querySelectorAll('#instructions li')].map(li => ({
        title: text(li.querySelector('h3')), description: text(li.querySelector('p')),
      })), article.steps, localized)
      const area = key.endsWith('Guide') ? 'article .notes' : '.questions'
      const links = page => [...page.querySelectorAll(area + ' a[href^="/"]')]
        .filter(link => !link.closest('.example')).map(link => link.getAttribute('href')).sort()
      assert.deepEqual(links(doc), links(english).map(href => localPath(href, locale)).sort(), localized)
      const blocks = page => [...page.querySelectorAll(area + ' :is(h2,h3,p,summary)')]
        .filter(el => !el.id).map(text)
      const original = blocks(english)
      const copy = blocks(doc)
      assert.equal(copy.length, original.length, localized)
      for (const [i, block] of copy.entries()) {
        assert.ok(block && !/\[\w+\||\{tool\}/.test(block), localized)
        if (original[i].length > 40) assert.notEqual(block, original[i], localized)
      }
      if (article.alt) {
        const image = doc.querySelector('#instructions figure img')
        assert.equal(image.alt, article.alt, localized)
        assert.equal(image.getAttribute('src'), '/examples/' + locale + '/' + path.split('/')[2] + '.webp')
      }
    }
  })
}
