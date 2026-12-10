<script setup lang="ts">
import { RouterLink } from 'vue-router'

defineProps<{ title: string; contactText: string }>()
</script>

<template>
  <main class="policy-page">
    <RouterLink to="/">Combine PDF</RouterLink>
    <h1>{{ title }}</h1>
    <p>{{ contactText }}</p>
    <a :href="'mailto:kosurij.dm@gmail.com?subject=' + encodeURIComponent(title)">kosurij.dm@gmail.com</a>
  </main>
</template>

<style scoped>
.policy-page { width: min(680px, calc(100% - 40px)); margin: clamp(44px, 9vw, 100px) auto; }
.policy-page h1 { font-family: var(--display-font); margin: 18px 0; }
.policy-page a { color: var(--color-text-primary); text-decoration: underline; text-underline-offset: .2em; }
</style>
