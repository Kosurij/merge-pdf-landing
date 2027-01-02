import { languages, localeFromPath, locales, localPath, translations } from '../src/i18n/locale.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { DOMParser, parseHTML } from 'linkedom'
import sharp from 'sharp'

const origin = 'https://combinepdf.now'
const tool = '/tools/merge-pdf/'
const guides = ['/guides/add-pages-to-pdf/', '/guides/split-pdf/', '/guides/extract-pages-from-pdf/']
const hub = '/tools/'
const split = '/tools/split-pdf/'
const converters = ['/tools/jpg-to-pdf/', '/tools/png-to-pdf/', '/tools/webp-to-pdf/']
const addedTools = ['/tools/extract-pdf-pages/', '/tools/combine-pdf-and-jpg/', ...converters]
const tools = [tool, split, ...addedTools]
const indexed = ['/', '/demo/', '/company/', '/company/about/', '/company/contact/', '/legal/', '/legal/terms/', '/legal/privacy/', '/legal/refund/', hub, ...tools, ...guides]
const hidden = ['/welcome/', '/uninstall/']
const read = file => readFileSync('dist' + file, 'utf8')
const pages = new Map([...indexed, ...hidden].map(path => [
  path, parseHTML(read(path + 'index.html')).document,
]))
const allRoutes = routes => routes.flatMap(path => translations(path).map(locale => localPath(path, locale)))
const allIndexed = allRoutes(indexed)
const allHidden = allRoutes(hidden)
const allPages = new Map([...allIndexed, ...allHidden].map(path => [
  path, pages.get(path) ?? parseHTML(read(path + 'index.html')).document,
]))
const home = pages.get('/')
const text = el => el.textContent.trim().replace(/\s+/g, ' ')
const graph = doc => JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent)['@graph']
const entity = type => graph(home).find(node => node['@type'] === type)

test('static pages keep their metadata and indexing rules', () => {
  const titles = new Set()
  for (const [path, doc] of allPages) {
    const canonical = origin + path
    assert.equal(doc.querySelector('link[rel=canonical]').getAttribute('href'), canonical)
    assert.equal(doc.querySelector('meta[property="og:url"]').content, canonical)
    assert.equal(doc.querySelector('meta[property="og:title"]').content, doc.title)
    assert.equal(doc.querySelector('meta[property="og:description"]').content, doc.querySelector('meta[name=description]').content)
    assert.ok(doc.title && !titles.has(doc.title))
    titles.add(doc.title)
    const robots = doc.querySelector('meta[name=robots]').content
    if (allHidden.includes(path)) {
      assert.match(robots, /noindex/)
      assert.equal(doc.querySelector('script[type="application/ld+json"]'), null)
    } else {
      assert.equal(robots, 'index, follow, max-image-preview:large')
      assert.equal(graph(doc).find(n => n['@id'] === canonical + '#webpage').url, canonical)
      assert.equal(doc.querySelectorAll('h1').length, 1)
    }
  }
  const sitemap = Array.from(read('/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g), m => m[1])
  assert.deepEqual(sitemap.sort(), allIndexed.map(path => origin + path).sort())
  assert.ok(read('/robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'))
  for (const [old, slug] of [['privacy', 'privacy'], ['privacypolicy', 'privacy'], ['terms', 'terms'], ['refund', 'refund']]) {
    const target = '/legal/' + slug + '/'
    assert.ok(read('/' + old + '/index.html').includes('0;url=' + target))
    const redirects = JSON.parse(readFileSync('vercel.json', 'utf8')).redirects
    assert.ok(redirects.some(r => r.source === '/' + old && r.statusCode === 301 && r.destination === target))
    assert.ok(readFileSync('netlify.toml', 'utf8').includes('from = "/' + old + '"\n  to = "' + target + '"\n  status = 301'))
  }
  assert.match(read('/uninstall/index.html'), /docs.google.com\/forms\/d\/1uE42s-LnmE18981SZrnWyVM24yCt8CFB77kp3mGf7TM\/viewform/)
})

test('tab icons include a decodable frame at each declared ICO size', async () => {
  const ico = readFileSync('dist/favicon.ico')
  assert.equal(ico.readUInt16LE(2), 1)
  const sizes = [16, 32, 48]
  assert.equal(ico.readUInt16LE(4), sizes.length)
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index
    assert.deepEqual([ico[entry], ico[entry + 1]], [size, size])
    const start = ico.readUInt32LE(entry + 12)
    const length = ico.readUInt32LE(entry + 8)
    const { info } = await sharp(ico.subarray(start, start + length)).raw().toBuffer({ resolveWithObject: true })
    assert.deepEqual([info.width, info.height], [size, size])
  }
  for (const [path, doc] of allPages) {
    const link = doc.head.querySelector('link[rel="icon"][href="/favicon.ico"]')
    assert.equal(link?.getAttribute('sizes'), '16x16 32x32 48x48', path)
  }
})

test('all pages have scalable and PNG favicons, an Apple icon and a localized manifest', async () => {
  for (const [path, doc] of allPages) {
    assert.equal(doc.head.querySelector('link[rel="icon"][type="image/svg+xml"][sizes="any"]')?.href, '/favicon/favicon.svg', path)
    assert.equal(doc.head.querySelector('link[rel="icon"][type="image/png"][sizes="96x96"]')?.href, '/favicon/favicon-96x96.png', path)
    assert.equal(doc.head.querySelector('link[rel="apple-touch-icon"][sizes="180x180"]')?.href, '/apple-touch-icon.png', path)
    const manifest = doc.head.querySelector('link[rel="manifest"]')
    assert.equal(manifest?.href, localPath('/site.webmanifest', localeFromPath(path)), path)
  }
  assert.equal((await sharp('dist/favicon/favicon.svg').metadata()).format, 'svg')
  for (const [file, size] of [['favicon/favicon-96x96.png', 96], ['apple-touch-icon.png', 180]]) {
    const { format, width, height, hasAlpha } = await sharp('dist/' + file).metadata()
    assert.deepEqual([format, width, height], ['png', size, size])
    if (size === 180) assert.equal(hasAlpha, false)
  }
})

test('installed shortcuts open in their own language and use the published brand icons', async () => {
  const { icons } = JSON.parse(read('/site.webmanifest'))
  for (const locale of locales) {
    const manifest = JSON.parse(read(localPath('/site.webmanifest', locale)))
    assert.equal(manifest.name, 'Combine PDF')
    assert.equal(manifest.lang, languages[locale].tag)
    assert.equal(manifest.start_url, localPath('/', locale))
    assert.equal(manifest.scope, '/')
    assert.equal(manifest.display, 'standalone')
    assert.deepEqual(manifest.icons, icons)
  }
  for (const purpose of ['any', 'maskable']) {
    for (const size of [192, 512]) {
      const icon = icons.find(item => item.purpose === purpose && item.sizes === size + 'x' + size)
      assert.equal(icon?.type, 'image/png')
      const { format, width, height, hasAlpha } = await sharp('dist' + icon.src).metadata()
      assert.deepEqual([format, width, height], ['png', size, size])
      if (purpose === 'maskable') assert.equal(hasAlpha, false)
    }
  }
  const url = origin + icons.find(icon => icon.purpose === 'any' && icon.sizes === '512x512').src
  assert.deepEqual(entity('Organization').logo, { '@type': 'ImageObject', url, width: 512, height: 512 })
  assert.equal(entity('SoftwareApplication').image, url)
})

test('session replay is disclosed and excludes the feedback form', () => {
  const policy = text(pages.get('/legal/privacy/').querySelector('main'))
  assert.match(policy, /session replay feature \(Webvisor\)/)
  assert.ok(pages.get('/uninstall/').querySelector('.ym-hide-content iframe[src^="https://docs.google.com/forms/"]'))
  for (const [path, doc] of allPages) {
    assert.equal(doc.querySelector('.ym-record-keys'), null, path)
  }
})

test('Bing verifies the root and crawlers can discover the matching short and extended references', () => {
  const full = read('/llms-full.txt')
  assert.ok(read('/llms.txt').includes('(' + origin + '/llms-full.txt)'))
  assert.match(full, /^# Combine PDF\n\n> .{1,199}\n/)
  assert.ok(!full.includes('/llms-full.txt'))
  for (const [path, doc] of allPages) {
    const tags = doc.head.querySelectorAll('meta[name="msvalidate.01"]')
    assert.equal(tags.length, path === '/' ? 1 : 0)
    if (path === '/') assert.match(tags[0].content, /^[A-F0-9]{32}$/)
    const reference = doc.head.querySelector('link[rel="describedby"][type="text/plain"]')
    if (allHidden.includes(path)) {
      assert.equal(reference, null)
      assert.ok(!full.includes(origin + path))
      continue
    }
    assert.equal(reference.href, origin + '/llms.txt')
    assert.ok(full.includes('(' + origin + path + ')'))
    for (const item of graph(doc)) {
      if (item['@type'] === 'HowTo') {
        for (const step of item.step) assert.ok(full.includes(step.text), path)
      }
      if (item['@type'] === 'FAQPage') {
        for (const question of item.mainEntity) assert.ok(full.includes(question.acceptedAnswer.text))
      }
    }
  }
})

test('sitemap revisions, public examples and video match the static pages and JSON-LD', () => {
  const xml = new DOMParser().parseFromString(read('/sitemap.xml'), 'text/xml')
  const value = (entry, name) => entry.getElementsByTagName(name)[0].textContent
  assert.equal(xml.getElementsByTagName('video:video').length, locales.length)
  for (const entry of xml.getElementsByTagName('url')) {
    const url = value(entry, 'loc')
    const path = new URL(url).pathname
    const doc = allPages.get(path)
    const nodes = graph(doc)
    const page = nodes.find(node => node['@id'] === url + '#webpage')
    assert.equal(value(entry, 'lastmod'), page.dateModified)
    assert.match(page.dateModified, /^\d{4}-\d{2}-\d{2}$/)
    assert.ok(existsSync('dist' + new URL(page.primaryImageOfPage.url).pathname))
    const images = [...entry.getElementsByTagName('image:loc')].map(el => el.textContent)
    const expected = [...doc.querySelectorAll('main img[src][alt]')]
      .filter(el => el.alt && !el.closest('#video')).map(el => new URL(el.src, url).href)
    assert.deepEqual(images, expected, path)
    if (localPath(path, 'en') === '/demo/') {
      const video = nodes.find(node => node['@type'] === 'VideoObject')
      assert.equal(value(entry, 'video:title'), video.name)
      assert.equal(value(entry, 'video:description'), video.description)
      assert.equal(value(entry, 'video:thumbnail_loc'), video.thumbnailUrl)
      assert.equal(value(entry, 'video:player_loc'), video.embedUrl)
      assert.equal(value(entry, 'video:publication_date'), video.uploadDate)
      assert.equal('PT' + value(entry, 'video:duration') + 'S', video.duration)
    }
  }
})

test('links, sections, local assets and social image exist in the build', () => {
  for (const [path, doc] of allPages) {
    for (const el of doc.querySelectorAll('a[href], link[href], [src]')) {
      const url = new URL(el.getAttribute('href') || el.getAttribute('src'), origin + path)
      if (url.origin !== origin) continue
      if (el.localName !== 'a' || /^\/(?:_astro|examples)\//.test(url.pathname)) {
        assert.ok(existsSync('dist' + url.pathname), url.pathname)
        continue
      }
      assert.ok(allPages.has(url.pathname), url.href)
      if (url.hash) assert.ok(allPages.get(url.pathname).getElementById(url.hash.slice(1)), url.href)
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
  assert.match(llms, /^# Combine PDF\n\n> .{1,199}\n/)
  assert.doesNotMatch(llms, /sample files|sample documents|Interactive examples/)
  assert.match(llms, /no daily quota/)
  for (const [, href] of llms.matchAll(/^- \[.+?\]\((.+?)\)/gm)) {
    const url = new URL(href)
    if (url.origin !== origin) {
      assert.equal(url.hostname, 'chromewebstore.google.com')
      continue
    }
    if (url.pathname === '/llms-full.txt') {
      assert.ok(existsSync('dist' + url.pathname))
      continue
    }
    assert.ok(allIndexed.includes(url.pathname), href)
    if (url.hash) assert.ok(allPages.get(url.pathname).getElementById(url.hash.slice(1)), href)
  }
  for (const path of allIndexed) assert.ok(llms.includes('(' + origin + path + ')'), path)
  for (const path of allHidden) assert.ok(!llms.includes(origin + path), path)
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
    if (['/', '/demo/', hub, ...tools, ...guides].includes(path)) seen.add(image.href)
  }
  assert.equal(seen.size, tools.length + guides.length + 3)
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
    if (!tools.includes(path)) assert.equal(page.querySelector('input[type=file]'), null)
    assert.doesNotMatch(read(path + 'index.html'), /\.worker-.*\.js/)
  }
  const limits = doc.querySelector('#limit')
  assert.match(text(limits.querySelector('p')), /two PDFs/)
  assert.ok(limits.querySelector('[data-placement="limit"]'))
  assert.ok(home.querySelector('a[href="' + tool + '"]'))
  assert.equal(doc.querySelectorAll('a[data-placement]').length, 4)
})

test('guide and tool links, breadcrumbs, schema and campaigns match the actual content', () => {
  const campaigns = ['merge_pdf', 'add_pages', 'split_pdf', 'extract_pages', 'tool_split_pdf', 'tool_extract_pages', 'tool_combine_pdf_jpg', 'tool_jpg_to_pdf', 'tool_png_to_pdf', 'tool_webp_to_pdf']
  for (const [i, path] of [tool, ...guides, split, ...addedTools].entries()) {
    const doc = pages.get(path)
    const howTo = graph(doc).find(n => n['@type'] === 'HowTo')
    assert.equal(howTo.name, text(doc.querySelector('#instructions h2')))
    assert.deepEqual(howTo.step.map(s => s.text), [...doc.querySelectorAll('#instructions li p')].map(text))
    const crumbs = graph(doc).find(n => n['@type'] === 'BreadcrumbList').itemListElement
    assert.equal(crumbs.at(-1).name, text(doc.querySelector('[aria-label="Breadcrumb"] [aria-current]')))
    assert.equal(crumbs.at(-1).item, origin + path)
    const parent = tools.includes(path) ? pages.get(hub) : home
    assert.ok(parent.querySelector('main a[href="' + path + '"]'))
    if (tools.includes(path)) {
      assert.equal(crumbs[1].item, origin + hub)
      assert.ok(doc.querySelector('nav[aria-label="Breadcrumb"] a[href="/tools/"]'))
    }
    const store = [...doc.querySelectorAll('a[href*="chromewebstore.google.com"]')]
    assert.ok(store.length >= 2)
    for (const link of store) {
      const url = new URL(link.href)
      assert.equal(url.searchParams.get('utm_campaign'), 'install_' + campaigns[i])
      assert.equal(url.searchParams.get('utm_content'), link.dataset.placement)
    }
    if (guides.includes(path)) {
      const image = doc.querySelector('figure img')
      assert.equal(howTo.image, origin + image.getAttribute('src'))
      assert.ok(image.alt && image.getAttribute('width') && image.getAttribute('height'))
    }
  }
})

test('the catalog groups seven web tools by task and links the converters to one another', () => {
  const catalog = pages.get(hub)
  const list = graph(catalog).find(node => node['@type'] === 'ItemList')
  assert.equal(graph(catalog).find(node => node['@type'] === 'CollectionPage').mainEntity['@id'], list['@id'])
  assert.equal(list.numberOfItems, 7)
  assert.deepEqual(list.itemListElement.map(item => item.url), tools.map(path => origin + path))
  const links = [...catalog.querySelectorAll('main .directory a')]
  assert.deepEqual(links.map(a => a.getAttribute('href')), tools)
  assert.deepEqual(links.map(a => text(a.querySelector('h3'))), list.itemListElement.map(item => item.name))
  assert.ok(home.querySelector('main a[href="/tools/"]'))
  for (const [path, doc] of pages) {
    if (doc.querySelector('.navbar')) assert.ok(doc.querySelector('#main-nav a[href="/tools/"]'), path)
    if (!hidden.includes(path)) for (const route of tools) assert.ok(doc.querySelector('footer a[href="' + route + '"]'))
  }
  for (const path of addedTools) {
    const doc = pages.get(path)
    if (converters.includes(path)) {
      const links = [...doc.querySelectorAll('.formats a')].map(a => a.getAttribute('href'))
      assert.deepEqual(links, converters.filter(route => route !== path))
    }
    assert.doesNotMatch(text(doc.querySelector('.lead')), /sample/)
    assert.match(text(doc.querySelector('.lead')), /free/)
    assert.doesNotMatch(text(doc.querySelector('h1')), /[a-z](?:PDF|WebP)|pagesfrom/)
  }
})

test('all seven tools use local pickers and defer worker and demo requests', () => {
  const formats = ['application/pdf', 'application/pdf', 'application/pdf', 'image/jpeg', 'image/jpeg', 'image/png', 'image/webp']
  for (const [i, path] of tools.entries()) {
    const doc = pages.get(path)
    const app = graph(doc).find(n => n['@type'] === 'WebApplication')
    assert.equal(app.name, text(doc.querySelector('h1')))
    assert.equal(app.offers.price, 0)
    assert.equal(app.url, origin + path)
    const file = doc.querySelector('.ym-hide-content input[type=file]')
    assert.equal(file.hasAttribute('multiple'), path === tool || path === '/tools/combine-pdf-and-jpg/')
    assert.ok(file.getAttribute('accept').split(',').includes(formats[i]))
    assert.equal(app['@id'], origin + path + '#' + doc.querySelector('[data-pdf-tool]').id)
    const webPage = graph(doc).find(n => n['@type'] === 'WebPage')
    assert.equal(webPage.mainEntity['@id'], app['@id'])
    assert.equal(app.mainEntityOfPage['@id'], webPage['@id'])
    assert.equal(app.description, doc.querySelector('meta[name=description]').content)
    assert.equal(app.isAccessibleForFree, true)
    assert.ok(app.featureList.includes('On-device processing'))
    assert.ok(read('/llms.txt').includes('(' + app.url + ') — ' + app.description))
    const how = graph(doc).find(n => n['@type'] === 'HowTo')
    assert.equal(how.about['@id'], app['@id'])
    assert.equal(app.softwareHelp['@id'], how['@id'])
    assert.equal(how.tool.name, app.name)
    assert.equal(how.tool.url, app.url)
    assert.ok(doc.querySelector('#limit [data-placement=limit]'))
    assert.ok(doc.querySelector('#promotion [data-placement=result]'))
    assert.equal(doc.querySelector('form, iframe, video[src], source[src]'), null)
    const demo = doc.querySelector('video[muted][playsinline][preload=none]')
    assert.ok(existsSync('dist' + demo.dataset.src))
    assert.doesNotMatch(read(path + 'index.html'), /\.worker-/)
  }
})

test('Extract offers an on-demand sample via the same bounded picker as personal PDFs', async () => {
  const { PDFDocument } = await import('pdf-lib')
  const path = '/tools/extract-pdf-pages/'
  const doc = pages.get(path)
  const sample = doc.querySelector('.ym-hide-content #sample')
  assert.equal(text(sample), 'Try a sample PDF')
  const pdf = await PDFDocument.load(readFileSync('dist' + sample.dataset.file))
  assert.equal(pdf.getPageCount(), 8)
  assert.equal(doc.querySelectorAll('#page-options button[aria-pressed=false]').length, 8)
  assert.equal(doc.querySelectorAll('input[type=file]').length, 1)
  assert.doesNotMatch(read(path + 'index.html'), /previews\.[^"]+\.js|pdf\.worker|<[^>]+(?:href|src)="[^"]+\.pdf"/)
})

test('the three WebP samples link to real one-page PDFs with matching proportions', async () => {
  const { PDFDocument } = await import('pdf-lib')
  const scenes = [...pages.get('/tools/webp-to-pdf/').querySelectorAll('.example figure')]
  assert.equal(scenes.length, 3)
  for (const scene of scenes) {
    const img = scene.querySelector('img')
    const bytes = readFileSync('dist' + scene.querySelector('a').getAttribute('href'))
    const doc = await PDFDocument.load(bytes)
    assert.equal(doc.getPageCount(), 1)
    const { width, height } = doc.getPage(0).getSize()
    assert.ok(Math.abs(width / height - img.getAttribute('width') / img.getAttribute('height')) < 0.0001)
  }
})

test('navigation, nested sections and the demo follow the same page structure', () => {
  assert.deepEqual([...home.querySelectorAll('#main-nav .link:not(.fallback) span')].map(text),
    ['Tools', 'Demo', 'Features', 'How it works', 'Pricing', 'FAQ'])
  assert.deepEqual([...home.querySelectorAll('#tool-links a')].map(a => a.getAttribute('href')), [...tools, hub])
  assert.equal(home.querySelector('[data-tutorial]').getAttribute('href'), '/demo/')
  const video = pages.get('/demo/')
  const item = graph(video).find(node => node['@type'] === 'VideoObject')
  assert.equal(video.querySelector('iframe'), null)
  assert.equal(item.embedUrl, video.querySelector('#video').dataset.embed)
  assert.equal(item.thumbnailUrl, origin + video.querySelector('#video img').getAttribute('src'))
  assert.equal(item.duration, video.querySelector('time').getAttribute('datetime'))
  assert.equal(item.name, text(video.querySelector('h1')))
  assert.equal(entity('WebSite').hasPart.length, indexed.length - 1)
  for (const path of indexed.filter(path => path !== '/')) {
    const doc = pages.get(path)
    const crumbs = graph(doc).find(node => node['@type'] === 'BreadcrumbList').itemListElement
    const visible = [...doc.querySelectorAll('[aria-label="Breadcrumb"] :is(a, [aria-current])')]
    assert.deepEqual(crumbs.map(crumb => crumb.name), visible.map(text), path)
    for (const [i, element] of visible.entries()) {
      assert.equal(crumbs[i].item, origin + (element.getAttribute('href') ?? path), path)
    }
  }
})
