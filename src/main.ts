import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import '@/styles/global.css'
import { useSystemTheme } from "@/composables/useSystemTheme.ts";

useSystemTheme()

createApp(App).use(router).mount('#app')
