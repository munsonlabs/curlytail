<script setup lang="ts">
import { BaseBreadcrumb, DashboardPageHeader, type BaseBreadcrumbItem } from '@curlytail/pegboard'
import { usePageActions } from './pageActions'

withDefaults(defineProps<{ title?: string; description?: string; crumbs?: BaseBreadcrumbItem[]; centred?: boolean }>(), {
  title: '',
  description: '',
  crumbs: () => [],
})
const slots = defineSlots<{ default?: () => unknown; actions?: () => unknown; aside?: () => unknown }>()
const headerActions = usePageActions()
</script>

<template>
  <Teleport v-if="headerActions && slots.actions" defer :to="headerActions">
    <slot name="actions" />
  </Teleport>
  <main class="app-page-main">
    <BaseBreadcrumb v-if="crumbs.length" :items="crumbs" />
    <DashboardPageHeader v-if="title" :title="title" :description="description || undefined" :centred="centred">
      <template v-if="slots.aside || (!headerActions && slots.actions)" #actions>
        <slot name="aside" />
        <slot v-if="!headerActions" name="actions" />
      </template>
    </DashboardPageHeader>
    <slot />
  </main>
</template>

<style scoped>
.app-page-main {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  width: min(66rem, 100% - 3rem);
  margin-inline: auto;
  padding-block: 6rem;
}
</style>
