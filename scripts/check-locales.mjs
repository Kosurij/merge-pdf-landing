import { chromium } from 'playwright'
import { PDFDocument } from 'pdf-lib'
import { unzipSync } from 'fflate'
import sharp from 'sharp'
import { existsSync, readFileSync } from 'node:fs'
import { resolve, sep } from 'node:path'
import assert from 'node:assert/strict'
import { landingPages, mergerPath, splitterPath, toolPaths } from '../src/data/paths.ts'
import { locales, localPath, translations } from '../src/i18n/locale.ts'

// Exercise the compiled output without a web server, analytics, CWS or live form requests.
const host = 'https://landing.test'
const dist = resolve('dist')
const errors = []
const browser = await chromium.launch()
const context = await browser.newContext({ reducedMotion: 'reduce', serviceWorkers: 'block' })
await context.route('**/*', route => {
  const request = route.request()
  const url = new URL(request.url())
  if (url.hostname === 'docs.google.com' && url.pathname.startsWith('/forms/')) {
    return route.fulfill({ contentType: 'text/html', body: '' })
  }
  const path = resolve(dist, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''))
  if (url.origin !== host || request.method() !== 'GET' || !path.startsWith(dist + sep) || !existsSync(path)) {
    errors.push('Unexpected request: ' + request.url())
    return route.abort()
  }
  return route.fulfill({ path })
})

async function checkKoreanFiles(page, at) {
  const report = { name: '보고서.pdf', mimeType: 'application/pdf', buffer: readFileSync('public/examples/ko/monthly-report.pdf') }
  const jpg = { name: '사진.jpg', mimeType: 'image/jpeg', buffer: await sharp('src/assets/logo.png').jpeg().toBuffer() }
  const png = { name: '그림.png', mimeType: 'image/png', buffer: readFileSync('src/assets/logo.png') }
  const webp = { name: '배송비.webp', mimeType: 'image/webp', buffer: readFileSync('public/examples/ko/courier.webp') }
  const input = page.locator('#pdf-input')
  for (const [path, files, count] of [
    [mergerPath, [report, { ...report, name: '부록.pdf' }], 16],
    [splitterPath, [report], 3],
    [toolPaths.combine, [report, jpg], 9],
    [toolPaths.jpeg, [jpg], 1], [toolPaths.png, [png], 1], [toolPaths.webp, [webp], 1],
  ]) {
    await page.goto(at(path))
    await page.locator('#choose:enabled').waitFor()
    if (path === mergerPath) {
      await input.setInputFiles(jpg)
      await page.waitForFunction(() => /[가-힣]/.test(document.querySelector('#notice').textContent))
    }
    await input.setInputFiles(files)
    if (path === splitterPath) {
      await page.locator('#interval').fill('3')
      await page.locator('#split').click()
    } else if (files.length === 2) await page.locator('#merge').click()
    await page.locator('#ready').waitFor()
    assert.match(await page.locator('#page-total').textContent(), /[가-힣]/)
    const result = page.waitForEvent('download')
    await page.locator('#download').click()
    const bytes = readFileSync(await (await result).path())
    if (path === splitterPath) {
      const parts = Object.values(unzipSync(bytes))
      assert.equal(parts.length, count)
      assert.deepEqual(await Promise.all(parts.map(async part => (await PDFDocument.load(part)).getPageCount())), [3, 3, 2])
    } else assert.equal((await PDFDocument.load(bytes)).getPageCount(), count)
  }
}

async function checkNavigationMotion(page, home) {
  const url = home + '?utm_source=test'
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url)
  const nav = page.locator('#main-nav')
  const panel = page.locator('#tool-links')
  const scrollBehavior = () => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)
  assert.equal(await scrollBehavior(), 'auto')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.locator('.menu').click()
  const initialHeight = (await nav.boundingBox()).height
  for (const button of ['#tool-toggle', '#menu-back']) {
    await page.locator(button).click()
    const transitions = await nav.evaluate(async el => {
      const active = el.getAnimations({ subtree: true })
      const durations = Object.fromEntries(active.map(t => [t.transitionProperty, t.effect.getTiming().duration]))
      await Promise.all(active.map(t => t.finished))
      return durations
    })
    assert.equal(transitions.transform, 300, button + ' should slide the tools panel')
    assert.equal(transitions.height, 300, button + ' should resize the menu')
    assert.equal(transitions['background-color'], 300, button + ' should tint the menu')
    assert.equal(transitions.opacity, 140, button + ' should fade labels')
    const open = button === '#tool-toggle'
    assert.equal(await panel.isVisible(), open)
    const height = (await nav.boundingBox()).height
    assert.ok(open ? height > initialHeight : height === initialHeight)
  }
  assert.equal(await scrollBehavior(), 'smooth')
  await nav.locator('a[href$="#pricing"]').click()
  assert.equal(page.url(), url + '#pricing')
  await page.waitForFunction(() => {
    const top = document.querySelector('#pricing').getBoundingClientRect().top
    return location.hash === '#pricing' && Math.abs(top - document.querySelector('.navbar').offsetHeight) <= 1
  })
  assert.equal(await nav.isVisible(), false)
  await page.emulateMedia({ reducedMotion: 'reduce' })
}

async function check(locale) {
  const page = await context.newPage()
  const at = path => host + localPath(path, locale)
  page.setDefaultTimeout(7500)
  page.on('pageerror', e => errors.push(page.url() + ' ' + e.message))
  const fit = async width => {
    await page.setViewportSize({ width, height: 860 })
    const over = await page.evaluate(async () => {
      await document.fonts.ready
      const root = document.documentElement
      const bar = document.querySelector('.navbar .bar')
      const outside = Array.from(document.querySelectorAll('h1,h2,h3,button,.install,.bar .brand'))
        .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 2)
        .map(el => el.id || el.textContent.trim().slice(0, 25))
      const hero = document.querySelector('#main-title')
      if (hero && innerWidth >= 1169 && hero.clientHeight > 2.2 * parseFloat(getComputedStyle(hero).lineHeight)) {
        outside.push('homepage heading needs a third line')
      }
      if (root.scrollWidth > innerWidth + 1) outside.push('document ' + root.scrollWidth)
      if (bar && bar.scrollWidth > bar.clientWidth + 1) outside.push('nav ' + bar.scrollWidth)
      return outside
    })
    if (over.length) errors.push(page.url() + ' at ' + width + 'px: ' + over.join(', '))
  }
  try {
    if (locale === 'ko') await checkNavigationMotion(page, at('/'))
    for (const path of ['/', ...Object.keys(landingPages).filter(p => p !== '/'), '/welcome/', '/uninstall/']) {
      if (!translations(path).includes(locale)) continue
      await page.goto(at(path))
      await fit(320)
      if (path === '/') {
        await page.locator('.language summary').click()
        await page.locator('.language-list a[aria-current]').waitFor()
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('.language[open]').count(), 0)
        await page.locator('.menu').click()
        await page.locator('#tool-toggle').click()
        await page.locator('#tool-links a').first().waitFor()
        await page.keyboard.press('Escape')
        assert.equal(await page.locator('#tool-links').isVisible(), false)
        await page.keyboard.press('Escape')
        await fit(390)
        await fit(1169)
      }
      await fit(1280)
      if (process.env.SHOTS && ['/', toolPaths.extract].includes(path)) {
        await page.screenshot({ path: '.tmp/' + locale + (path === '/' ? '-home' : '-extract') + '.png' })
      }
    }
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(at(toolPaths.extract))
    await fit(390)
    await page.locator('#sample').click()
    await page.locator('#page-options canvas').nth(7).waitFor()
    const picks = page.locator('#page-options button')
    await picks.nth(1).click()
    await picks.nth(4).click()
    if (process.env.SHOTS) await page.screenshot({ path: '.tmp/' + locale + '-sample.png' })
    await page.locator('#extract-pages').click()
    await page.locator('#ready').waitFor()
    await fit(320)
    const result = page.waitForEvent('download')
    await page.locator('#download').click()
    const file = await result
    assert.match(file.suggestedFilename(), /\.pdf$/i)
    assert.equal((await PDFDocument.load(readFileSync(await file.path()))).getPageCount(), 2)
    if (locale === 'ko') {
      await page.locator('#reset').click()
      const long = await PDFDocument.load(readFileSync('public/examples/ko/monthly-report.pdf'))
      long.addPage()
      await page.locator('#pdf-input').setInputFiles({
        name: '보고서.pdf', mimeType: 'application/pdf', buffer: Buffer.from(await long.save()),
      })
      await page.locator('#page-options canvas').nth(7).waitFor()
      await page.locator('#page-number').fill('32')
      await page.locator('#jump-to').click()
      assert.match(await page.locator('#page-number').evaluate(el => el.validationMessage), /[가-힣]/)
      await picks.first().click()
      await picks.nth(1).click()
      await picks.nth(2).click()
      await page.locator('#limit').waitFor()
      await fit(320)
      await page.locator('#back').click()
      await checkKoreanFiles(page, at)
      await page.goto(at(toolPaths.extract))
      await page.locator('.language summary').click()
      await page.locator('.language-list a[lang="es"]').click()
      await page.waitForURL(host + '/es' + toolPaths.extract)
      assert.equal(await page.locator('html').getAttribute('lang'), 'es')
    }
    console.log(locale + ' passed page, menu and PDF browser actions')
  } finally { await page.close() }
}

try {
  for (const locale of locales) await check(locale)
  assert.deepEqual(errors, [])
} finally { await browser.close() }
