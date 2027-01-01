import type { APIRoute } from 'astro'
import panel from '../assets/guides/side-panel.webp'
import { files, scenes } from '../data/examples'
import { landingPages, toolPaths } from '../data/paths'
import { dateModified } from '../data/revisions'
import { siteSections } from '../data/sections'
import { catalog } from '../i18n/catalog'
import { locales, localPath, translations } from '../i18n/locale'

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string) => xml(new URL(path, site).href)
  const paths = Object.keys(landingPages).sort()
  const entries = locales.flatMap(locale => {
    const { demo } = siteSections(locale)
    const images = new Map<string, string[]>([
      ['/', [locale === 'en' ? panel.src : '/examples/' + locale + '/panel.webp']],
      [toolPaths.combine, files.map(file => locale === 'en' ? file.thumb.src
        : '/examples/' + locale + '/' + file.name.split('.')[0].toLowerCase() + '.webp')],
      [toolPaths.webp, scenes.map(scene => scene.image.src)],
    ])
    for (const guide of catalog(locale).guides) images.set(guide.path, [guide.image.src])
    return paths.filter(path => translations(path).includes(locale)).map(path => {
      const address = localPath(path, locale)
      const pictures = (images.get(path) ?? []).map(src => `
    <image:image><image:loc>${absolute(src)}</image:loc></image:image>`).join('')
      const video = path === demo.path ? `
    <video:video>
      <video:thumbnail_loc>${absolute(demo.thumbnail)}</video:thumbnail_loc>
      <video:title>${xml(demo.heading)}</video:title>
      <video:description>${xml(demo.description)}</video:description>
      <video:player_loc>${xml(demo.embedUrl)}</video:player_loc>
      <video:duration>${demo.seconds}</video:duration>
      <video:publication_date>${demo.uploadDate}</video:publication_date>
    </video:video>` : ''
      return `  <url>
    <loc>${absolute(address)}</loc>
    <lastmod>${dateModified(address)}</lastmod>${pictures}${video}
  </url>`
    })
  })
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${entries.join('\n')}
</urlset>
`
  return new Response(sitemap, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } })
}
