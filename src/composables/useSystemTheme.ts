import { onMounted, onBeforeUnmount, ref } from 'vue'

const query = '(prefers-color-scheme: dark)'
export const isDark = ref(false)

function syncTheme() {
  const saved = localStorage.getItem('theme')
  isDark.value = saved === 'dark' || (saved !== 'light' && window.matchMedia(query).matches)
  document.documentElement.dataset.theme = isDark.value ? 'dark' : 'light'
}

export function toggleTheme() {
  localStorage.setItem('theme', isDark.value ? 'light' : 'dark')
  syncTheme()
}

export function useSystemTheme() {
  onMounted(() => {
    syncTheme()
    window.matchMedia(query).addEventListener('change', syncTheme)
  })
  onBeforeUnmount(() => window.matchMedia(query).removeEventListener('change', syncTheme))
}
