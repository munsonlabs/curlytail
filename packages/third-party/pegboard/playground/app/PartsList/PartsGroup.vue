<script setup lang="ts">
import { useId } from 'vue'
import { BaseIcon } from '@munsonlabs/pegboard'

defineProps<{ label: string; icon: string; count: number }>()
const open = defineModel<boolean>('open', { default: true })
const bodyId = useId()
</script>

<template>
  <section class="parts-group">
    <button type="button" class="parts-group-head" :aria-expanded="open" :aria-controls="bodyId" @click="open = !open">
      <BaseIcon :name="icon" class="parts-group-icon" />
      <span class="parts-group-label">{{ label }}</span>
      <span class="parts-group-count">{{ count }}</span>
      <BaseIcon name="i-lucide-chevron-right" class="parts-group-chevron" />
    </button>
    <ul v-show="open" :id="bodyId" class="parts-group-items">
      <slot />
    </ul>
  </section>
</template>

<style scoped src="./styles/PartsGroup.css"></style>
