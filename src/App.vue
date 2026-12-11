<script setup lang="ts">
import NavigationBar from '@/components/NavigationBar.vue'
import { RouterView, useRoute } from 'vue-router'
import { useHead } from '@unhead/vue'
import { siteUrl, structuredData } from '@/data/structuredData'

const route = useRoute()

useHead(() => {
  const { title, description, noindex } = route.meta
  const url = new URL(route.matched[0].path, siteUrl).href
  const image = new URL('/social-preview.png', siteUrl).href
  const imageAlt = 'Combine PDF for Chrome with three PDF documents merging into one.'
  return {
    title,
    link: [{ rel: 'canonical', href: url }],
    meta: [
      { name: 'description', content: description },
      { name: 'robots', content: noindex ? 'noindex, nofollow' : 'index, follow' },
      { property: 'og:site_name', content: 'Combine PDF' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: url },
      { property: 'og:title', content: title },
      { property: 'og:description', content: description },
      { property: 'og:image', content: image },
      { property: 'og:image:type', content: 'image/png' },
      { property: 'og:image:width', content: '1200' },
      { property: 'og:image:height', content: '631' },
      { property: 'og:image:alt', content: imageAlt },
      { name: 'twitter:card', content: 'summary_large_image' },
      { name: 'twitter:title', content: title },
      { name: 'twitter:description', content: description },
      { name: 'twitter:image', content: image },
      { name: 'twitter:image:alt', content: imageAlt },
    ],
    script: noindex ? [] : [{ key: 'page-schema', type: 'application/ld+json', textContent: structuredData(url, title, description) }],
  }
})
</script>

<template>
  <div class="layout">
    <NavigationBar v-if="route.name !== 'uninstall'" />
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
