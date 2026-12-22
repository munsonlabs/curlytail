<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { DocsLayout, DocsPageHead, DocsPager, Prose } from '@curlytail/pegboard'

// A demo has no router: its pages are addresses on this one, and the one open is read from the address.
const page = (name: string) => `#/docs-layout/${name}`
const current = ref(page('installing'))
onMounted(() => {
  if (location.hash.startsWith(page(''))) current.value = location.hash
  useEventListener(window, 'hashchange', () => (current.value = location.hash))
})

const tabs = computed(() => [
  { label: 'Guide', icon: 'i-lucide-compass', to: page('introduction'), current: true },
  { label: 'Reference', icon: 'i-lucide-book-marked', to: page('reference'), current: false },
])
const groups = [
  {
    title: 'Getting started',
    icon: 'i-lucide-rocket',
    pages: [
      { title: 'Introduction', to: page('introduction') },
      { title: 'Installing', to: page('installing') },
    ],
  },
  { title: 'Concepts', icon: 'i-lucide-boxes', pages: [{ title: 'Kits', to: page('kits') }] },
]
const headings = [
  { id: 'install', text: 'Install', depth: 2 },
  { id: 'import-it', text: 'Import it', depth: 2 },
]
const search = groups.flatMap((group) => group.pages.map((each) => ({ ...each, section: 'Guide' })))
const words = `
<h2 id="install"><a href="#install">Install</a></h2>
<p>Add the package to your app with <code>npm install</code>.</p>
<h2 id="import-it"><a href="#import-it">Import it</a></h2>
<p>Once, where your app starts.</p>`
</script>

<template>
  <DocsLayout :tabs="tabs" :groups="groups" :headings="headings" :search="search" :current="current" source="https://example.com/source">
    <template #logo><strong class="docs-layout-demo-name">Recipes</strong></template>
    <article class="docs-layout-demo-page">
      <DocsPageHead title="Installing" description="From nothing to a first card." eyebrow="Getting started" />
      <Prose :html="words" />
      <DocsPager :previous="{ title: 'Introduction', to: page('introduction') }" :next="{ title: 'Kits', to: page('kits') }" />
    </article>
    <template #footer>Recipes · made up for this demo</template>
  </DocsLayout>
</template>

<style scoped>
.docs-layout-demo-name {
  font-size: 0.9375rem;
}
.docs-layout-demo-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2rem;
  max-width: 44rem;
}
</style>
