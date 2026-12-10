import { ref } from 'vue'

const media = window.matchMedia('(prefers-color-scheme: dark)')
export const isDark = ref(false)

function syncTheme() {
  const saved = localStorage.getItem('theme')
  isDark.value = saved === 'dark' || (saved !== 'light' && media.matches)
  document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light'
}

export function toggleTheme() {
  localStorage.setItem('theme', isDark.value ? 'light' : 'dark')
  syncTheme()
}

export function useSystemTheme() {
  syncTheme()
  media.addEventListener('change', syncTheme)
}
