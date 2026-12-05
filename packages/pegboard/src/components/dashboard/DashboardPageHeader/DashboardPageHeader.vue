<script setup lang="ts">
import type { DashboardPageHeaderProps, DashboardPageHeaderSlots } from './scripts/DashboardPageHeader.types'

withDefaults(defineProps<DashboardPageHeaderProps>(), { as: 'h1' })
const slots = defineSlots<DashboardPageHeaderSlots>()
</script>

<template>
  <header data-slot="root" :class="['dashboard-page-header', ui?.root]" :data-centred="centred || undefined">
    <div data-slot="wrapper" :class="['dashboard-page-header-wrapper', ui?.wrapper]">
      <component :is="as" data-slot="title" :class="['dashboard-page-header-title', ui?.title]">
        <slot name="title">{{ title }}</slot>
        <template v-if="titleMuted || slots.muted">
          {{ ' '
          }}<span data-slot="muted" :class="['dashboard-page-header-muted', ui?.muted]"
            ><slot name="muted">{{ titleMuted }}</slot></span
          >
        </template>
      </component>
      <p v-if="description || slots.description" data-slot="description" :class="['dashboard-page-header-description', ui?.description]">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div v-if="slots.actions" data-slot="actions" :class="['dashboard-page-header-actions', ui?.actions]"><slot name="actions" /></div>
  </header>
</template>

<style scoped src="./styles/DashboardPageHeader.css"></style>
