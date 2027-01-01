// Run after Astro builds. Render the site's own document illustration and translated headings offline.
import { readFileSync, mkdirSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { chromium } from 'playwright'
import sharp from 'sharp'
import { landingPages } from '../src/data/paths.ts'
import { languages, locales, translations, localPath } from '../src/i18n/locale.ts'

const documentAt = path => parseHTML(readFileSync('dist' + path + 'index.html', 'utf8')).document
const font = readFileSync('src/assets/fonts/bricolage-grotesque-latin.woff2').toString('base64')
const logo = readFileSync('src/assets/logo.png').toString('base64')
const sheets = documentAt('/').querySelector('.sheets').outerHTML

const browser = await chromium.launch()
try {
  const page = await browser.newPage({ offline: true })
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face { font-family: Bricolage; src: url(data:font/woff2;base64,${font}); font-weight: 600 800 }
    :root { --display-font: Bricolage, system-ui, sans-serif }
    body { margin: 0; color: #102344; font: 700 40px/1.1 var(--display-font);
      background: radial-gradient(ellipse at 87% 68%, #d6e8ff 0, #f0f7ff 28%, #fff 62%);
      height: 100vh; display: flex; flex-direction: column; justify-content: space-between;
      box-sizing: border-box; padding: 5.3% 6%; letter-spacing: -.035em }
    header { display: flex; align-items: center; gap: 16px }
    h1 { width: 52vw; margin: 0; line-height: 1.08; letter-spacing: -.044em; text-wrap: balance }
    h1:lang(ko) { word-break: keep-all; line-height: 1.23 }
    h1:lang(ja) { line-height: 1.23 }
    footer { color: #125ee8; font-size: 32px; letter-spacing: -.02em }
    .sheets { position: absolute; width: 45vw; aspect-ratio: 600/390; right: 2%; top: 50%; transform: translateY(-50%) }
    .marks { position: absolute; inset: 0; width: 100%; color: #125ee8 }
    .sheet { position: absolute; width: 40%; left: 30%; top: 5%; overflow: visible;
      filter: drop-shadow(0 14px 12px #164c9621) drop-shadow(0 3px 4px #164c9610) }
    .sheet[data-position="0"] { z-index: 1; transform: rotate(-2deg) }
    .sheet[data-position="1"] { transform: translate(66%, 17%) rotate(13deg) scale(.86) }
    .sheet[data-position="2"] { transform: translate(-66%, 17%) rotate(-13deg) scale(.86) }
    </style>
    <header><img src="data:image/png;base64,${logo}" width="58" height="58">Combine PDF</header>
    <h1></h1><footer>combinepdf.now</footer>${sheets}`)
  for (const locale of locales.filter(key => key !== 'en')) {
    const folder = 'public/social/' + locale
    mkdirSync(folder, { recursive: true })
    for (const [pathname, key] of Object.entries(landingPages)) {
      if (!translations(pathname).includes(locale)) continue
      const doc = documentAt(localPath(pathname, locale))
      const heading = doc.querySelector('h1').textContent.trim().replace(/\s+/g, ' ')
      for (const cover of key === 'demo' ? [false, true] : [false]) {
        await page.setViewportSize(cover ? { width: 1280, height: 720 } : { width: 1200, height: 630 })
        await page.evaluate(async ({ heading, lang }) => {
          document.documentElement.lang = lang
          const title = document.querySelector('h1')
          title.textContent = heading
          await document.fonts.ready
          for (let size = 88; size >= 42; size -= 2) {
            title.style.fontSize = size + 'px'
            if (title.scrollWidth <= title.clientWidth && title.scrollHeight < 320) return
          }
          throw new Error('Heading does not fit: ' + heading)
        }, { heading, lang: languages[locale].tag })
        const image = sharp(await page.screenshot())
        if (cover) await image.webp({ quality: 92 }).toFile(folder + '/demo-cover.webp')
        else await image.png({ palette: true, dither: 0, compressionLevel: 9 }).toFile(folder + '/' + key + '.png')
      }
    }
    console.log('Rendered previews for ' + locale)
  }
} finally {
  await browser.close()
}
