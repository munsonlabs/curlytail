<script setup lang="ts">
import DashboardPageHeader from '../../dashboard/DashboardPageHeader/DashboardPageHeader.vue'
import type { DocsPageHeadProps } from './scripts/DocsPageHead.types'

defineProps<DocsPageHeadProps>()
const slots = defineSlots<{ actions?: () => unknown }>()
</script>

<template>
  <div data-slot="root" :class="['docs-page-head', ui?.root]">
    <p v-if="eyebrow" data-slot="eyebrow" :class="['docs-page-head-eyebrow', ui?.eyebrow]">{{ eyebrow }}</p>
    <DashboardPageHeader :title="title" :description="description" :ui="{ title: ui?.title, description: ui?.description, actions: ui?.actions }">
      <template v-if="slots.actions" #actions><slot name="actions" /></template>
    </DashboardPageHeader>
  </div>
</template>

<style scoped src="./styles/DocsPageHead.css"></style>
