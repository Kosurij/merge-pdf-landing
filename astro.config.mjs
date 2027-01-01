import { defineConfig } from 'astro/config'
import { buildIndexNow } from './scripts/indexnow-build.mjs'
import { origin } from './src/data/site.mjs'

export default defineConfig({
  site: origin,
  integrations: [{ name: 'indexnow', hooks: { 'astro:build:done': buildIndexNow } }],
  output: 'static',
  build: { format: 'directory' },
  redirects: {
    '/privacy': { status: 301, destination: '/legal/privacy/' },
    '/privacypolicy': { status: 301, destination: '/legal/privacy/' },
    '/terms': { status: 301, destination: '/legal/terms/' },
    '/refund': { status: 301, destination: '/legal/refund/' },
  },
})
