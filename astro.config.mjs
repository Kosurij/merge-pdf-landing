import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://combinepdf.now',
  output: 'static',
  build: { format: 'directory' },
  redirects: { '/privacy': { status: 301, destination: '/privacypolicy/' } },
})
