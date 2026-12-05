<script setup lang="ts">
import BaseButton from '../BaseButton/BaseButton.vue'
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseEmptyProps } from './scripts/BaseEmpty.types'

withDefaults(defineProps<BaseEmptyProps>(), { variant: 'outline', size: 'md' })
const slots = defineSlots<{
  leading?: () => unknown
  title?: () => unknown
  description?: () => unknown
  actions?: () => unknown
  footer?: () => unknown
}>()
</script>

<template>
  <div data-slot="root" :class="['base-empty', ui?.root]" :data-variant="variant" :data-size="size">
    <div
      v-if="icon || slots.leading || title || slots.title || description || slots.description"
      data-slot="header"
      :class="['base-empty-header', ui?.header]"
    >
      <slot name="leading">
        <span v-if="icon" data-slot="avatar" :class="['base-empty-avatar', ui?.avatar]"
          ><BaseIcon :name="icon" data-slot="icon" :class="['base-empty-icon', ui?.icon]"
        /></span>
      </slot>
      <h2 v-if="title || slots.title" data-slot="title" :class="['base-empty-title', ui?.title]">
        <slot name="title">{{ title }}</slot>
      </h2>
      <p v-if="description || slots.description" data-slot="description" :class="['base-empty-description', ui?.description]">
        <slot name="description">{{ description }}</slot>
      </p>
    </div>
    <div v-if="actions?.length || slots.actions" data-slot="body" :class="['base-empty-body', ui?.body]">
      <div data-slot="actions" :class="['base-empty-actions', ui?.actions]">
        <slot name="actions">
          <BaseButton v-for="(action, index) in actions" :key="index" :size="size" v-bind="action" />
        </slot>
      </div>
    </div>
    <div v-if="slots.footer" data-slot="footer" :class="['base-empty-footer', ui?.footer]"><slot name="footer" /></div>
  </div>
</template>

<style scoped src="./styles/BaseEmpty.css"></style>
