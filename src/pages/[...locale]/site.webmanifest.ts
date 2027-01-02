import type { APIRoute } from 'astro'
import { languages, locales, localPath, type Locale } from '../../i18n/locale'

export function getStaticPaths() {
  return locales.map(locale => ({
    params: { locale: locale === 'en' ? undefined : locale },
    props: { locale },
  }))
}

export const GET: APIRoute<{ locale: Locale }> = ({ props: { locale } }) => {
  const manifest = {
    id: '/',
    name: 'Combine PDF',
    short_name: 'Combine PDF',
    lang: languages[locale].tag,
    start_url: localPath('/', locale),
    scope: '/',
    display: 'standalone',
    theme_color: '#ffffff',
    background_color: '#ffffff',
    icons: [192, 512].flatMap(size => {
      const sizes = size + 'x' + size
      return [
        { src: '/favicon/web-app-manifest-' + sizes + '.png', sizes, type: 'image/png', purpose: 'any' },
        { src: '/favicon/maskable-' + sizes + '.png', sizes, type: 'image/png', purpose: 'maskable' },
      ]
    }),
  }
  return new Response(JSON.stringify(manifest), { headers: { 'Content-Type': 'application/manifest+json' } })
}
