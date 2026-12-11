<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { legalAddress } from '@/data/product'

defineProps<{ title: string; updated: string }>()
</script>

<template>
  <main class="policy-page">
    <RouterLink to="/">Combine PDF</RouterLink>
    <h1>{{ title }}</h1>
    <p class="policy-page__date">Last updated {{ updated }}</p>
    <slot />
    <address>{{ legalAddress }}</address>
  </main>
</template>

<style scoped>
.policy-page { width: min(74ch, calc(100% - 40px)); margin: clamp(32px, 6vw, 72px) auto; line-height: 1.65; }
.policy-page h1 { font-family: var(--display-font); font-size: clamp(2rem, 5vw, 3rem); line-height: 1.12; margin: 20px 0 8px; }
.policy-page__date { color: var(--color-text-secondary); margin-bottom: 2rem; }
.policy-page :slotted(h2) { font-family: var(--display-font); line-height: 1.25; margin: 2rem 0 .75rem; }
.policy-page :slotted(h3) { margin-top: 1rem; }
.policy-page :slotted(p), .policy-page :slotted(ul) { margin: .75rem 0; }
.policy-page :slotted(ul) { padding-inline-start: 1.5rem; }
.policy-page :deep(a) { color: var(--color-text-primary); text-decoration: underline; text-underline-offset: .2em; overflow-wrap: anywhere; }
.policy-page address { font-style: normal; color: var(--color-text-secondary); }
</style>
