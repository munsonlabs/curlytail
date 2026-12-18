<script setup lang="ts">
import StatusDot from '../StatusDot/StatusDot.vue'
import type { StatusCardProps, StatusCardSlots } from './scripts/StatusCard.types'

withDefaults(defineProps<StatusCardProps>(), { color: 'neutral', as: 'div' })
const slots = defineSlots<StatusCardSlots>()
</script>

<template>
  <component :is="as" data-slot="root" :class="['status-card', ui?.root]" :data-color="color">
    <p data-slot="name" :class="['status-card-name', ui?.name]">
      <StatusDot :color="color" :halo="halo" />
      {{ name }}
      <span v-if="slots.aside" data-slot="aside" :class="['status-card-aside', ui?.aside]"><slot name="aside" /></span>
    </p>
    <p data-slot="title" :class="['status-card-title', ui?.title]">{{ title }}</p>
    <p v-if="detail || slots.detail" data-slot="detail" :class="['status-card-detail', ui?.detail]">
      <slot name="detail">{{ detail }}</slot>
    </p>
    <div v-if="slots.actions" data-slot="actions" :class="['status-card-actions', ui?.actions]"><slot name="actions" /></div>
  </component>
</template>

<style scoped src="./styles/StatusCard.css"></style>
