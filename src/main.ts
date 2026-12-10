import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes, scrollBehavior } from './router'
import '@/styles/global.css'

export const createApp = ViteSSG(App, { routes, scrollBehavior }, undefined, {
  hydration: import.meta.env.PROD,
})
