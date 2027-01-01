import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { DOMParser, parseHTML } from 'linkedom'
import { isPageUrl, key } from '../src/lib/indexnow.mjs'
import { origin } from '../src/data/site.mjs'

// Ignore Astro's hashed assets, CSS, hydration data, and script-only rebuilds.
export function fingerprint(html, url) {
  const { document } = parseHTML(html)
  const canonical = document.head.querySelector('link[rel="canonical"]')?.href
  const robots = document.head.querySelector('meta[name="robots"]')?.content.toLowerCase().split(/[\s,]+/)
  if (canonical !== url || !robots?.includes('index') || robots.includes('noindex') || robots.includes('none')) {
    throw new Error('Non-canonical or non-indexable sitemap URL ' + url)
  }
  const description = document.head.querySelector('meta[name="description"]')?.content
  const main = document.querySelector('main')
  if (!main || !document.title || !description) throw new Error('Missing search content at ' + url)
  for (const element of main.querySelectorAll('script, style, template')) element.remove()
  const text = main.textContent.replace(/\s+/g, ' ').trim()
  if (!text) throw new Error('Empty main at ' + url)
  return createHash('sha256').update([document.title, description, text].join('\n')).digest('hex')
}

export async function buildIndexNow({ dir }) {
  const xml = await readFile(new URL('sitemap.xml', dir), 'utf8')
  const sitemap = new DOMParser().parseFromString(xml, 'text/xml')
  const pages = {}
  for (const location of sitemap.getElementsByTagName('loc')) {
    const url = location.textContent
    if (!isPageUrl(url) || pages[url]) throw new Error('Invalid or duplicate sitemap URL ' + url)
    const file = new URL(new URL(url).pathname.slice(1) + 'index.html', dir)
    pages[url] = fingerprint(await readFile(file, 'utf8'), url)
  }
  if (!pages[origin + '/']) throw new Error('Missing homepage in sitemap')
  const deployId = process.env.DEPLOY_ID ?? null
  await writeFile(new URL(key + '.txt', dir), key)
  await writeFile(new URL('indexnow.json', dir), JSON.stringify({ deployId, pages }))
}
