import { origin } from '../data/site.mjs'

// Public proof of host ownership, served at /<key>.txt on the production domain.
export const key = '8ead2f926b074505a47de9602232c3b4'

export function isPageUrl(value) {
  if (!URL.canParse(value)) return false
  const { pathname } = new URL(value)
  return value === origin + pathname && /^\/(?:[a-z0-9-]+\/)*$/.test(pathname)
}

function validSnapshot(pages) {
  return pages?.[origin + '/'] && Object.entries(pages).every(([url, hash]) =>
    isPageUrl(url) && typeof hash === 'string' && /^[0-9a-f]{64}$/.test(hash))
}

export async function notify(deployId, store, request = fetch) {
  // Locked or superseded deployments can succeed without reaching the public domain.
  const live = await request(origin + '/indexnow.json', {
    redirect: 'error', signal: AbortSignal.timeout(8000),
  })
  if (!live.ok) throw new Error('IndexNow manifest HTTP ' + live.status)
  const { deployId: current, pages } = await live.json()
  if (!current || current !== deployId) {
    console.log('IndexNow skipped, deploy is not live', deployId)
    return
  }
  if (!validSnapshot(pages)) throw new Error('Invalid live IndexNow manifest')

  const snapshot = await store.getWithMetadata('submitted', { type: 'json' })
  if (snapshot && !validSnapshot(snapshot.data)) throw new Error('Invalid IndexNow snapshot')
  const previous = snapshot?.data ?? {}
  const urls = new Set([...Object.keys(pages), ...Object.keys(previous)])
  const urlList = [...urls].filter(url => pages[url] !== previous[url])
  if (!urlList.length) {
    console.log('IndexNow skipped, no content changes')
    return
  }

  const result = await request('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: new URL(origin).host, key, urlList }),
    redirect: 'error', signal: AbortSignal.timeout(12000),
  })
  if (![200, 202].includes(result.status)) throw new Error('IndexNow HTTP ' + result.status)

  // A concurrent deployment must not overwrite a more recent submission.
  const condition = snapshot ? { onlyIfMatch: snapshot.etag } : { onlyIfNew: true }
  const saved = await store.setJSON('submitted', pages, condition)
  if (!saved.modified) throw new Error('IndexNow snapshot changed during submission')
  console.log('IndexNow HTTP', result.status, 'URLs:', urlList.length, 'deploy:', deployId)
}
