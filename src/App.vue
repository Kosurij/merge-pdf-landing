<script setup lang="ts">
import NavigationBar from '@/components/NavigationBar.vue'
import { RouterView } from 'vue-router'
import { watch, computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const TITLES: Record<string, string> = {
  '/terms': 'Terms of Service | Combine PDF',
  '/refund': 'Refund Policy | Combine PDF',
  '/privacyPolicy': 'Privacy Policy | Combine PDF',
  '/privacy': 'Privacy Policy | Combine PDF',
  '/welcome': 'Welcome | Combine PDF',
  '/uninstall': 'Uninstall | Combine PDF',
  '/': 'Combine PDF | Merge, extract and split PDFs',
}

const getTitleFromPath = (path: string): string => TITLES[path] || 'Combine PDF'

const showNavigation = computed(() => route.path !== '/uninstall')

watch(
    () => route.path,
    (newPath) => {
      document.title = getTitleFromPath(newPath)
      const canonicalPath = newPath === '/privacy' ? '/privacyPolicy' : newPath
      document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute(
        'href', new URL(canonicalPath, 'https://combinepdf.now').href
      )
    },
    { immediate: true }
)
</script>

<template>
  <div class="layout">
    <NavigationBar v-if="showNavigation" />
    <RouterView />
  </div>
</template>

<style>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--color-background);
  color: var(--color-text-primary);
}
</style>
