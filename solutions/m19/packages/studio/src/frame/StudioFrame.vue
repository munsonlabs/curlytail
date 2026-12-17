<script setup>
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useHost } from '@curlytail/editor/host'
import { libraryTabs } from './libraryTabs.js'

const host = useHost()
const route = useRoute()
const library = computed(() => (typeof route.params.library === 'string' ? route.params.library : ''))
const tabs = computed(() => (library.value ? libraryTabs(host.modules, library.value) : []))
</script>

<template>
  <div class="studio-frame">
    <header class="studio-frame-header">
      <RouterLink class="studio-frame-mark" :to="{ name: 'home' }">Curlytail studio</RouterLink>
      <span v-if="library" class="studio-frame-library">{{ library }}</span>
      <nav v-if="tabs.length" class="studio-frame-tabs">
        <RouterLink v-for="tab in tabs" :key="tab.label" class="studio-frame-tab" :to="tab.to">{{ tab.label }}</RouterLink>
      </nav>
    </header>
    <main class="studio-frame-page">
      <RouterView :key="route.fullPath" />
    </main>
  </div>
</template>

<style>
body {
  margin: 0;
  font-family: system-ui, sans-serif;
}
</style>

<style scoped>
.studio-frame-header {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  align-items: center;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid #e5e7eb;
}
.studio-frame-mark {
  font-weight: 700;
  color: inherit;
  text-decoration: none;
}
.studio-frame-library {
  color: GrayText;
}
.studio-frame-tabs {
  display: flex;
  gap: 0.25rem;
}
.studio-frame-tab {
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  color: inherit;
  text-decoration: none;
}
.studio-frame-tab.router-link-exact-active {
  background: #eef2ff;
  color: #4338ca;
}
.studio-frame-page {
  padding: 1rem;
}
</style>
