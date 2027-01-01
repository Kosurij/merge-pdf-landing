import { storeUrl } from './product'

export type Placement = 'header' | 'hero' | 'rating' | 'pricing' | 'footer'

export function storeLink(placement: Placement) {
  const url = new URL(storeUrl)
  url.searchParams.set('utm_source', 'site')
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', 'install_home')
  url.searchParams.set('utm_content', placement)
  return url.href
}
