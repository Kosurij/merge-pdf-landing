import { storeUrl } from './product'
import { landingPage, type Placement } from './paths'
import { languages, localeFromPath, type Locale } from '../i18n/locale'

export function listing(locale: Locale) {
  const url = new URL(storeUrl)
  url.searchParams.set('hl', languages[locale].tag)
  return url.href
}

export function storeLink(placement: Placement, path = '/') {
  const page = landingPage(path)
  if (!page) throw new Error('Unregistered installation page ' + path)
  const url = new URL(listing(localeFromPath(path)))
  url.searchParams.set('utm_source', 'site')
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', 'install_' + page)
  url.searchParams.set('utm_content', placement)
  return url.href
}
