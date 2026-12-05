<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef, watch } from 'vue'
import { BaseIcon, BaseInput, useStored } from '@munsonlabs/pegboard'
import { CATALOGUE } from '../../lib/catalogue'
import { GUIDES } from '../../lib/guides'
import { hrefTo } from '../../lib/route'
import PartsGroup from './PartsGroup.vue'
import { partsMatching } from './scripts/partsMatching'

const props = defineProps<{ current?: string }>()
const search = ref('')
const searching = computed(() => !!search.value.trim())
// The guides first, found by their names as the parts are.
const GUIDE_GROUP = { label: 'Guides', icon: 'i-lucide-book-open', items: GUIDES.map((each) => ({ ...each, from: '', api: [] })) }
const groups = computed(() => partsMatching([GUIDE_GROUP, ...CATALOGUE], search.value))

// The kinds folded away, by label; a search opens every kind with a match.
const folded = useStored<string[]>('pegboard-playground:folded', [])
const isOpen = (label: string) => searching.value || !folded.value.includes(label)
const setOpen = (label: string, open: boolean) => (folded.value = open ? folded.value.filter((each) => each !== label) : [...folded.value, label])

const list = useTemplateRef('list')
async function showCurrent() {
  await nextTick()
  list.value?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest' })
}
onMounted(showCurrent)
watch(() => props.current, showCurrent)
</script>

<template>
  <nav ref="list" class="parts-list" aria-label="Parts" data-tour="demo-parts">
    <BaseInput v-model="search" icon="i-lucide-search" size="sm" placeholder="Find a part" aria-label="Find a part" class="parts-list-search" />
    <a v-if="!searching" :href="hrefTo()" class="parts-list-link parts-list-home" :aria-current="current ? undefined : 'page'">
      <BaseIcon name="i-lucide-layout-grid" class="parts-list-home-icon" />
      Overview
    </a>
    <PartsGroup
      v-for="group in groups"
      :key="group.label"
      :label="group.label"
      :icon="group.icon"
      :count="group.items.length"
      :open="isOpen(group.label)"
      @update:open="(open) => setOpen(group.label, open)"
    >
      <li v-for="item in group.items" :key="item.id">
        <a :href="hrefTo(item.id)" class="parts-list-link" :aria-current="item.id === current ? 'page' : undefined">{{ item.name }}</a>
      </li>
    </PartsGroup>
    <p v-if="!groups.length" class="parts-list-none">Nothing matches.</p>
  </nav>
</template>

<style scoped src="./styles/PartsList.css"></style>
