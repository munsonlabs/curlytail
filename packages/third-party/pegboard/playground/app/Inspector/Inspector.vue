<script setup lang="ts">
import { computed } from 'vue'
import { BaseTabs, useStored, type BaseTabsItem } from '@munsonlabs/pegboard'
import type { Entry } from '../../lib/catalogue'
import type { LiveProps } from '../../lib/liveProps'
import ApiReference from '../ApiReference/ApiReference.vue'
import PropsPanel from '../PropsPanel/PropsPanel.vue'
import AboutTab from './AboutTab.vue'
import CodeTab from './CodeTab.vue'

const props = defineProps<{ entry: Entry; live: LiveProps }>()
const propsMode = defineModel<boolean>('propsMode', { default: false })

const tabs = computed<BaseTabsItem[]>(() => [
  { value: 'about', label: 'About' },
  ...(props.entry.controls ? [{ value: 'props', label: 'Props' }] : []),
  { value: 'code', label: 'Code' },
  { value: 'reference', label: 'Reference' },
])
// Props is the address's to say (`#/<id>/props`); the other tab last read is kept from part to part, and is where
// leaving Props goes back to.
const stored = useStored('pegboard-playground:tab', 'about')
const tab = computed({
  get: () => (propsMode.value ? 'props' : ['code', 'reference'].includes(stored.value) ? stored.value : 'about'),
  set: (next) => {
    if (next !== 'props') stored.value = next
    propsMode.value = next === 'props'
  },
})
</script>

<template>
  <BaseTabs
    v-model="tab"
    :items="tabs"
    variant="link"
    color="neutral"
    size="sm"
    label="About this part"
    :ui="{ root: 'inspector', list: 'inspector-tabs', content: 'inspector-content' }"
  >
    <template #about><AboutTab :key="entry.id" :entry="entry" /></template>
    <template #props>
      <PropsPanel v-if="entry.controls" :key="`props-${entry.id}`" :live="live" />
    </template>
    <template #code><CodeTab :key="`code-${entry.id}`" :entry="entry" :live="live" /></template>
    <template #reference><ApiReference :key="`api-${entry.id}`" :names="entry.api" /></template>
  </BaseTabs>
</template>

<style src="./styles/Inspector.tabs.css"></style>
