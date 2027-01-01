import { storeUrl } from './product'
import { landingPage, type Placement } from './paths'

export function storeLink(placement: Placement, path = '/') {
  const page = landingPage(path)
  if (!page) throw new Error('Unregistered installation page ' + path)
  const url = new URL(storeUrl)
  url.searchParams.set('utm_source', 'site')
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', 'install_' + page)
  url.searchParams.set('utm_content', placement)
  return url.href
}
