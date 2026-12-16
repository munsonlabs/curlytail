<script setup lang="ts">
import { computed, ref } from 'vue'
import { PageTabs } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const open = ref('widgets')
const PAGES = [
  { id: 'widgets', label: 'Widgets', icon: 'i-lucide-layout-grid', count: 12 },
  { id: 'theme', label: 'Theme', icon: 'i-lucide-palette' },
  { id: 'layouts', label: 'Layouts', icon: 'i-lucide-panels-top-left', count: 3 },
  { id: 'releases', label: 'Releases', icon: 'i-lucide-rocket' },
]
// A demo has no router: each tab says whether it's the one open, and a click opens it.
const tabs = computed(() => PAGES.map((page) => ({ ...page, to: `#${page.id}`, current: page.id === open.value })))
const opened = (event: MouseEvent) => {
  const id = (event.target as Element).closest('a')?.getAttribute('href')?.slice(1)
  if (!id) return
  event.preventDefault()
  open.value = id
}
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Folding for room">
      <SpecimenItem label="Whole"><PageTabs :items="tabs" label="News" @click="opened" /></SpecimenItem>
      <SpecimenItem label="Their icons"><PageTabs :items="tabs" label="News" :folded="1" @click="opened" /></SpecimenItem>
      <SpecimenItem label="One menu"><PageTabs :items="tabs" label="News" :folded="2" /></SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>
