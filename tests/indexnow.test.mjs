import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import handler from '../netlify/functions/deploy-succeeded.mjs'
import { fingerprint } from '../scripts/indexnow-build.mjs'
import { origin } from '../src/data/site.mjs'
import { key, notify } from '../src/lib/indexnow.mjs'

const home = origin + '/'
const tool = home + 'tools/merge-pdf/'
const other = home + 'tools/png-to-pdf/'
const built = path => readFileSync('dist/' + path, 'utf8')
const manifest = JSON.parse(built('indexnow.json'))

test('IndexNow publishes a public proof and only canonical sitemap pages', () => {
  assert.match(key, /^[a-z0-9-]{8,128}$/)
  assert.equal(built(key + '.txt'), key)
  const urls = [...built('sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1])
  assert.deepEqual(Object.keys(manifest.pages), urls)
  for (const url of urls) {
    const html = built(new URL(url).pathname.slice(1) + 'index.html')
    assert.equal(manifest.pages[url], fingerprint(html, url))
    assert.match(manifest.pages[url], /^[0-9a-f]{64}$/)
  }
})

test('changes to copy and metadata count but new asset names and scripts do not', () => {
  const html = `<html><head><title>Title</title><meta name="description" content="Intro">
    <link rel="canonical" href="${home}"><meta name="robots" content="index, follow, max-image-preview:large">
    </head><body><main><p>Copy</p><img src="v1.webp"><script>v1</script><style>v1</style></main></body></html>`
  const original = fingerprint(html, home)
  assert.equal(fingerprint(html.replaceAll('v1', 'v2'), home), original)
  for (const field of ['Title', 'Intro', 'Copy']) {
    assert.notEqual(fingerprint(html.replace(field, 'Changed'), home), original)
  }
  assert.throws(() => fingerprint(html, tool), /canonical/)
  assert.throws(() => fingerprint(html.replace('index, follow', 'noindex, follow'), home), /indexable/)
  assert.throws(() => fingerprint(built('uninstall/index.html'), home + 'uninstall/'), /indexable/)
})

test('previews, branch deploys and incomplete events cannot submit URLs', async () => {
  for (const payload of [{ context: 'deploy-preview', id: '123' }, { context: 'branch-deploy', id: '456' },
    { context: 'production' }, undefined]) {
    await handler(Response.json({ payload }))
  }
})

function fixture() {
  const release = { deployId: 'live', pages: { [home]: manifest.pages[home], [tool]: manifest.pages[tool] } }
  const sent = []
  let snapshot = null
  const store = {
    async getWithMetadata() { return snapshot },
    async setJSON(name, data, condition) {
      assert.equal(name, 'submitted')
      assert.deepEqual(condition, snapshot ? { onlyIfMatch: snapshot.etag } : { onlyIfNew: true })
      snapshot = { data, etag: 'v' + sent.length }
      return { modified: true }
    },
  }
  const run = (status = 200) => notify('live', store, async (url, options) => {
    assert.equal(options.redirect, 'error')
    if (url === home + 'indexnow.json') return Response.json(release)
    assert.equal(url, 'https://api.indexnow.org/indexnow')
    assert.equal(options.method, 'POST')
    const body = JSON.parse(options.body)
    assert.equal(body.host, 'combinepdf.now')
    assert.equal(body.key, key)
    sent.push(body.urlList)
    return new Response(null, { status })
  })
  return { run, sent, release, store, snapshot: () => snapshot }
}

for (const status of [200, 202]) {
  test(`IndexNow HTTP ${status} records the first batch, skips duplicates and reports edits, additions and removals`, async () => {
    const f = fixture()
    await f.run(status)
    await f.run(status)
    f.release.pages = { [home]: 'a'.repeat(64), [other]: manifest.pages[other] }
    await f.run(status)
    assert.deepEqual(f.sent, [[home, tool], [home, other, tool]])
    assert.deepEqual(f.snapshot().data, f.release.pages)
  })
}

test('rejected changes remain pending and conflicting writes fail visibly', async () => {
  const f = fixture()
  await f.run()
  const first = f.snapshot()
  f.release.pages[other] = manifest.pages[other]
  await assert.rejects(f.run(429), /429/)
  assert.equal(f.snapshot(), first)
  await f.run()
  assert.deepEqual(f.sent, [[home, tool], [other], [other]])
  f.store.setJSON = async () => ({ modified: false })
  delete f.release.pages[tool]
  await assert.rejects(f.run(), /snapshot changed/)
})

test('stale events and malformed or cross-domain manifests cannot send or erase URLs', async () => {
  const f = fixture()
  f.release.deployId = 'newer'
  await f.run()
  f.release.deployId = 'live'
  for (const pages of [{}, { [home]: 'invalid' }, ...['https://other.example/', home + '?id=1', home + 'indexnow.json']
    .map(url => ({ [home]: manifest.pages[home], [url]: manifest.pages[tool] }))]) {
    f.release.pages = pages
    await assert.rejects(f.run(), /Invalid live/)
  }
  assert.deepEqual(f.sent, [])
  assert.equal(f.snapshot(), null)
})
