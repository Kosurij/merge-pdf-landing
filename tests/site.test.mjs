import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { parseHTML } from 'linkedom'

const origin = 'https://combinepdf.now'
const tool = '/tools/merge-pdf/'
const guides = ['/guides/add-pages-to-pdf/', '/guides/split-pdf/', '/guides/extract-pages-from-pdf/']
const indexed = ['/', '/terms/', '/privacypolicy/', '/refund/', tool, ...guides]
const hidden = ['/welcome/', '/uninstall/']
const read = file => readFileSync('dist' + file, 'utf8')
const pages = new Map([...indexed, ...hidden].map(path => [
  path, parseHTML(read(path + 'index.html')).document,
]))
const home = pages.get('/')
const text = el => el.textContent.trim().replace(/\s+/g, ' ')
const graph = doc => JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph']
const entity = type => graph(home).find(node => node['@type'] === type)

test('static pages keep their metadata and indexing rules', () => {
  const titles = new Set()
  for (const [path, doc] of pages) {
    const canonical = origin + path
    assert.equal(doc.querySelector('link[rel=canonical]').getAttribute('href'), canonical)
    assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical)
    assert.equal(doc.querySelector('meta[property="og:title"]').content, doc.title)
    assert.equal(doc.querySelector('meta[property="og:description"]').content, doc.querySelector('meta[name=description]').content)
    assert.ok(doc.title && !titles.has(doc.title))
    titles.add(doc.title)
    const robots = doc.querySelector('meta[name=robots]').content
    if (hidden.includes(path)) {
      assert.match(robots, /noindex/)
      assert.equal(doc.querySelector('script[type="application/ld+json"]'), null)
    } else {
      assert.equal(robots, 'index, follow, max-image-preview:large')
      assert.equal(graph(doc).find(n => n['@id'] === canonical + '#webpage').url, canonical)
      assert.equal(doc.querySelectorAll('h1').length, 1)
    }
  }
  const sitemap = Array.from(read('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  assert.deepEqual(sitemap.sort(), indexed.map(path => origin + path).sort())
  assert.ok(read('/robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
  assert.match(read('/privacy/index.html'), /0;url=\/privacypolicy\//)
  assert.match(read('/uninstall/index.html'), /docs.google.com\/forms\/d\/1uE42s-LnmE18981SZrnWyVM24yCt8CFB77kp3mGf7TM\/viewform/)
})

test('session replay is disclosed and excludes the feedback form', () => {
  const policy = text(pages.get('/privacypolicy/').querySelector('main'))
  assert.match(policy, /session replay feature \(Webvisor\)/)
  assert.ok(pages.get('/uninstall/').querySelector('.ym-hide-content iframe[src^="https://docs.google.com/forms/"]'))
  for (const [path, doc] of pages) {
    assert.equal(doc.querySelector('.ym-record-keys'), null, path)
  }
})

test('links, sections, local assets and social image exist in the build', () => {
  for (const [path, doc] of pages) {
    for (const el of doc.querySelectorAll('a[href], link[href], [src]')) {
      const url = new URL(el.getAttribute('href') || el.getAttribute('src'), origin + path)
      if (url.origin !== origin) continue
      if (el.localName !== 'a' || url.pathname.startsWith('/_astro/')) {
        assert.ok(existsSync('dist' + url.pathname), url.pathname)
        continue
      }
      assert.ok(pages.has(url.pathname), url.href)
      if (url.hash) assert.ok(pages.get(url.pathname).getElementById(url.hash.slice(1)), url.href)
    }
  }
  const image = readFileSync('dist/social-preview.png')
  assert.equal(image.readUInt32BE(16), Number(home.querySelector('meta[property="og:image:width"]').content))
  assert.equal(image.readUInt32BE(20), Number(home.querySelector('meta[property="og:image:height"]').content))
})

test('store links identify each placement and keep the original extension ID', () => {
  const links = [...home.querySelectorAll('a[href*="chromewebstore.google.com"]')]
  assert.deepEqual(links.map(a => a.dataset.placement).sort(), ['footer', 'header', 'hero', 'pricing', 'rating'])
  for (const link of links) {
    const url = new URL(link.href)
    assert.equal(url.origin, 'https://chromewebstore.google.com')
    assert.ok(url.pathname.endsWith('/onffhmkpneimffpbjfeedikfielemlcb'))
    assert.equal(url.searchParams.get('utm_source'), 'site')
    assert.equal(url.searchParams.get('utm_medium'), 'referral')
    assert.equal(url.searchParams.get('utm_campaign'), 'install_home')
    assert.equal(url.searchParams.get('utm_content'), link.dataset.placement)
  }
  assert.equal(home.querySelector('iframe, [download], input[type=file], astro-island'), null)
  assert.equal(home.querySelectorAll('[data-preview] .sheet').length, 3)
  assert.match(text(home.querySelector('h1')), /^Combine PDF files in Chrome$/)
  assert.doesNotMatch(read('/index.html'), /103836658|Works offline|planned subscriptions|Italy trip/i)
})

test('FAQ, instructions and offers match the server-rendered copy', () => {
  const questions = entity('FAQPage').mainEntity
  const details = [...home.querySelectorAll('#faq details')]
  assert.equal(questions.length, details.length)
  details.forEach((detail, i) => {
    assert.equal(text(detail.querySelector('summary')), questions[i].name)
    assert.equal(text(detail.querySelector('p')), questions[i].acceptedAnswer.text)
  })
  const steps = entity('HowTo').step
  assert.deepEqual([...home.querySelectorAll('#how-it-works li p')].map(text), steps.map(s => s.text))
  const offers = entity('SoftwareApplication').offers
  assert.deepEqual(offers.map(o => [o.priceCurrency, o.price]), [['USD', 3.99], ['USD', 30], ['USD', 40]])
  const plans = [...home.querySelectorAll('#pricing article')]
  assert.deepEqual(plans.map(el => text(el.querySelector('h3'))), offers.map(o => o.name))
  assert.deepEqual(plans.map(el => text(el.querySelector('strong'))), offers.map(o => '$' + o.price))
})

test('public URLs agree across robots, sitemap, llms, metadata and social cards', () => {
  const robots = read('/robots.txt')
  assert.match(robots, /^User-agent: \*$/m)
  assert.match(robots, /^Allow: \/$/m)
  assert.doesNotMatch(robots, /^Disallow:/m)
  const llms = read('/llms.txt')
  for (const path of indexed) assert.ok(llms.includes('(' + origin + path + ')'), path)
  for (const path of hidden) assert.ok(!llms.includes(origin + path), path)
  const seen = new Set()
  const descriptions = new Set()
  for (const [path, doc] of pages) {
    const meta = key => doc.querySelector('meta[name="' + key + '"],meta[property="' + key + '"]').content
    assert.ok(meta('description') && !descriptions.has(meta('description')))
    descriptions.add(meta('description'))
    assert.equal(meta('og:locale'), 'en_US')
    assert.equal(meta('twitter:title'), doc.title)
    assert.equal(meta('twitter:description'), meta('description'))
    assert.equal(meta('twitter:image'), meta('og:image'))
    assert.equal(meta('twitter:image:alt'), meta('og:image:alt'))
    const image = new URL(meta('og:image'))
    assert.equal(image.origin, origin)
    const card = readFileSync('dist' + image.pathname)
    assert.equal(card.readUInt32BE(16), 1200)
    assert.equal(card.readUInt32BE(20), 630)
    if (['/', tool, ...guides].includes(path)) seen.add(image.href)
  }
  assert.equal(seen.size, 5)
})

test('the free app has its own instructions, safe file picker and install paths', () => {
  const doc = pages.get(tool)
  const app = graph(doc).find(n => n['@type'] === 'WebApplication')
  assert.equal(app.name, text(doc.querySelector('h1')))
  assert.equal(app.offers.price, 0)
  assert.equal(app.url, origin + tool)
  assert.ok(doc.querySelector('.ym-hide-content input[type=file][multiple][accept*="application/pdf"]'))
  assert.equal(doc.querySelector('form, iframe'), null)
  for (const [path, page] of pages) {
    if (path !== tool) assert.equal(page.querySelector('input[type=file]'), null)
    assert.doesNotMatch(read(path + 'index.html'), /merge\.worker-.*\.js/)
  }
  const limits = doc.querySelector('#limit')
  assert.match(text(limits.querySelector('p')), /two PDFs/)
  assert.ok(limits.querySelector('[data-placement="limit"]'))
  assert.ok(home.querySelector('a[href="' + tool + '"]'))
  assert.equal(doc.querySelectorAll('a[data-placement]').length, 4)
})

test('guide and tool links, breadcrumbs, schema and campaigns match the actual content', () => {
  const campaigns = ['merge_pdf', 'add_pages', 'split_pdf', 'extract_pages']
  for (const [i, path] of [tool, ...guides].entries()) {
    const doc = pages.get(path)
    const howTo = graph(doc).find(n => n['@type'] === 'HowTo')
    assert.equal(howTo.name, text(doc.querySelector('#instructions h2')))
    assert.deepEqual(howTo.step.map(s => s.text), [...doc.querySelectorAll('#instructions li p')].map(text))
    const crumbs = graph(doc).find(n => n['@type'] === 'BreadcrumbList').itemListElement
    assert.equal(crumbs.at(-1).name, text(doc.querySelector('[aria-label="Breadcrumb"] [aria-current]')))
    assert.equal(crumbs.at(-1).item, origin + path)
    assert.ok(home.querySelector('main a[href="' + path + '"]'))
    const store = [...doc.querySelectorAll('a[href*="chromewebstore.google.com"]')]
    assert.ok(store.length >= 2)
    for (const link of store) {
      const url = new URL(link.href)
      assert.equal(url.searchParams.get('utm_campaign'), 'install_' + campaigns[i])
      assert.equal(url.searchParams.get('utm_content'), link.dataset.placement)
    }
    if (path !== tool) {
      const image = doc.querySelector('figure img')
      assert.equal(howTo.image, origin + image.getAttribute('src'))
      assert.ok(image.alt && image.getAttribute('width') && image.getAttribute('height'))
    }
  }
})
