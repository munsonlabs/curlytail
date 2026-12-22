<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useEventListener } from '@vueuse/core'
import { DocsOnThisPage, DocsSearch, DocsTree } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

// A demo has no router: its pages are addresses on this one, and the one open is read from the address.
const page = (name: string) => `#/docs-navigation/${name}`
const current = ref(page('installing'))
onMounted(() => {
  if (location.hash.startsWith(page(''))) current.value = location.hash
  useEventListener(window, 'hashchange', () => (current.value = location.hash))
})

const groups = [
  {
    title: 'Getting started',
    icon: 'i-lucide-rocket',
    pages: [
      { title: 'Introduction', to: page('introduction') },
      { title: 'Installing', to: page('installing') },
    ],
  },
  {
    title: 'Concepts',
    icon: 'i-lucide-boxes',
    pages: [
      { title: 'Kits', to: page('kits') },
      { title: 'Themes', to: page('themes') },
    ],
  },
]
const headings = [
  { id: 'install', text: 'Install', depth: 2 },
  { id: 'with-npm', text: 'With npm', depth: 3 },
  { id: 'import-it', text: 'Import it', depth: 2 },
]
const items = [
  { title: 'Introduction', to: page('introduction'), section: 'Guide', description: 'What it is, in a page.' },
  { title: 'Installing', to: page('installing'), section: 'Guide', description: 'From nothing to a first card.' },
  { title: 'With npm', to: page('installing'), section: 'Guide', page: 'Installing' },
  { title: 'Kits', to: page('kits'), section: 'Concepts', description: 'What an app gives its cards.' },
  { title: 'Themes', to: page('themes'), section: 'Concepts', description: 'How every card looks at once.' },
]
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Finding a page">
      <SpecimenItem label="The tree"><DocsTree :groups="groups" :current="current" class="docs-navigation-demo-tree" /></SpecimenItem>
      <SpecimenItem label="On this page"><DocsOnThisPage :headings="headings" /></SpecimenItem>
      <SpecimenItem label="Search, or ⌘K"><DocsSearch :items="items" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.docs-navigation-demo-tree {
  width: 14rem;
}
</style>
