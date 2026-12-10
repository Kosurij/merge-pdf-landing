import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import type {} from 'vite-ssg'
import vue from '@vitejs/plugin-vue'
import svgLoader from 'vite-svg-loader'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [
    vue(),
    svgLoader()
  ],
  ssgOptions: {
    dirStyle: 'nested',
    includedRoutes: (_paths, routes) => routes.filter(route => !route.redirect).map(route => route.path),
  },
  build: {
    assetsInlineLimit: 4096, // small assets inlined as base64
    cssCodeSplit: true,
    minify: 'esbuild',
    rollupOptions: {
      output: {
        manualChunks: undefined
      }
    }
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
