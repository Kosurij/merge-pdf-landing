import type { APIRoute } from 'astro'

export const GET: APIRoute = ({ site }) => {
  // Bingbot and AI crawlers follow the same rules. Lifecycle pages need to expose noindex.
  const rules = ['User-agent: *', 'Allow: /', '', 'Sitemap: ' + new URL('/sitemap.xml', site), '']
  return new Response(rules.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
