import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://combinepdf.now',
  output: 'static',
  build: { format: 'directory' },
  redirects: {
    '/privacy': { status: 301, destination: '/legal/privacy/' },
    '/privacypolicy': { status: 301, destination: '/legal/privacy/' },
    '/terms': { status: 301, destination: '/legal/terms/' },
    '/refund': { status: 301, destination: '/legal/refund/' },
  },
})
