<script setup lang="ts">
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseAlertProps } from './scripts/BaseAlert.types'

withDefaults(defineProps<BaseAlertProps>(), { color: 'primary', variant: 'solid' })
const slots = defineSlots<{ leading?: () => unknown; title?: () => unknown; description?: () => unknown; actions?: () => unknown }>()
</script>

<template>
  <div data-slot="root" :class="['base-alert', ui?.root]" :data-color="color" :data-variant="variant">
    <slot name="leading">
      <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['base-alert-icon', ui?.icon]" />
    </slot>
    <div data-slot="wrapper" :class="['base-alert-wrapper', ui?.wrapper]">
      <div v-if="title || slots.title" data-slot="title" :class="['base-alert-title', ui?.title]">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="description || slots.description" data-slot="description" :class="['base-alert-description', ui?.description]">
        <slot name="description">{{ description }}</slot>
      </div>
      <div v-if="actions?.length || slots.actions" data-slot="actions" :class="['base-alert-actions', ui?.actions]">
        <slot name="actions">
          <BaseButton v-for="(action, index) in actions" :key="index" size="xs" v-bind="action" />
        </slot>
      </div>
    </div>
  </div>
</template>

<style scoped src="./styles/BaseAlert.css"></style>
