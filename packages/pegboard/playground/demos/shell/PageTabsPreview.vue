<script setup lang="ts">
import { PageTabs } from '@curlytail/pegboard'

const tabs = [
  { label: 'Widgets', icon: 'i-lucide-layout-grid', to: '#widgets', count: 12, current: true },
  { label: 'Theme', icon: 'i-lucide-palette', to: '#theme' },
  { label: 'Releases', icon: 'i-lucide-rocket', to: '#releases' },
]
</script>

<template>
  <PageTabs :items="tabs" label="News" />
</template>
