<script setup lang="ts">
import { computed } from 'vue'
import DashboardNav from '../../dashboard/DashboardNav/DashboardNav.vue'
import { useLabels } from '../../../composables/useLabels'
import type { DashboardNavItem } from '../../../types/dashboard'
import type { DocsLink } from '../../../types/docsSite'
import type { DocsTreeProps } from './scripts/DocsTree.types'

const props = withDefaults(defineProps<DocsTreeProps>(), { current: undefined })
const emit = defineEmits<{ select: [page: DocsLink] }>()
const labels = useLabels()

const pageItem = (page: DocsLink): DashboardNavItem => ({
  label: page.title,
  icon: page.icon,
  to: page.to,
  active: props.current === undefined ? undefined : page.to === props.current,
  onSelect: () => emit('select', page),
})

const items = computed<DashboardNavItem[]>(() =>
  props.groups.flatMap((group) =>
    group.title ? [{ label: group.title, icon: group.icon, defaultOpen: true, children: group.pages.map(pageItem) }] : group.pages.map(pageItem),
  ),
)
</script>

<template>
  <DashboardNav :items="items" :label="label ?? labels.docsPages" :collapsed="false" :ui="{ root: ['docs-tree', ui?.root].join(' ') }" />
</template>

<style scoped src="./styles/DocsTree.css"></style>
