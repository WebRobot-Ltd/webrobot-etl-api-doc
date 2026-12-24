<script setup>
// Scalar's standalone bundle, served as an asset of this site (no CDN).
// It runs in a frame so that its global styles cannot leak into the other pages.
import { computed } from 'vue'
import { useData } from 'vitepress'

const { isDark, lang } = useData()
const src = computed(() => `/api-reference.html?theme=${isDark.value ? 'dark' : 'light'}`)
const title = computed(() => (lang.value === 'it' ? 'Riferimento API' : 'API reference'))
</script>

<template>
  <ClientOnly><iframe class="api-frame" :src="src" :title="title" /></ClientOnly>
</template>
