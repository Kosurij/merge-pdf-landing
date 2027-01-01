import type { APIRoute } from 'astro'
import panel from '../assets/guides/side-panel.webp'
import { files, scenes } from '../data/examples'
import { landingPages, toolPaths } from '../data/paths'
import { dateModified } from '../data/revisions'
import { demo } from '../data/sections'
import { guides } from '../data/workflows'

const images = new Map<string, string[]>([
  ['/', [panel.src]],
  [toolPaths.combine, files.map(file => file.thumb.src)],
  [toolPaths.webp, scenes.map(scene => scene.image.src)],
])
for (const guide of guides) images.set(guide.path, [guide.image.src])

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export const GET: APIRoute = ({ site }) => {
  const absolute = (path: string) => xml(new URL(path, site).href)
  const paths = Object.keys(landingPages).sort()
  const entries = paths.map(path => {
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
    <loc>${absolute(path)}</loc>
    <lastmod>${dateModified(path)}</lastmod>${pictures}${video}
  </url>`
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
