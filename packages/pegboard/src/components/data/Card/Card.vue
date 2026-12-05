<script setup lang="ts">
import BaseIcon from '../../base/BaseIcon/BaseIcon.vue'
import { provideInCard, useCardVariant } from './scripts/cardVariant'
import type { CardProps } from './scripts/Card.types'

const props = withDefaults(defineProps<CardProps>(), { as: 'section', color: 'neutral' })
const slots = defineSlots<{
  default?: () => unknown
  title?: () => unknown
  description?: () => unknown
  actions?: () => unknown
  footer?: () => unknown
}>()

const variant = useCardVariant(() => props.variant)
provideInCard()
</script>

<template>
  <component :is="as" data-slot="root" :class="['card', ui?.root]" :data-variant="variant" :data-selected="selected || undefined">
    <header v-if="title || slots.title || description || slots.description || slots.actions" data-slot="header" :class="['card-header', ui?.header]">
      <span v-if="icon" data-slot="icon" :class="['card-icon', ui?.icon]" :data-color="color">
        <BaseIcon :name="icon" data-slot="leadingIcon" :class="['card-leading-icon', ui?.leadingIcon]" />
      </span>
      <div data-slot="wrapper" :class="['card-wrapper', ui?.wrapper]">
        <h2 v-if="title || slots.title" data-slot="title" :class="['card-title', ui?.title]">
          <slot name="title">{{ title }}</slot>
        </h2>
        <p v-if="description || slots.description" data-slot="description" :class="['card-description', ui?.description]">
          <slot name="description">{{ description }}</slot>
        </p>
      </div>
      <div v-if="slots.actions" data-slot="actions" :class="['card-actions', ui?.actions]"><slot name="actions" /></div>
    </header>
    <div v-if="slots.default" data-slot="body" :class="['card-body', ui?.body]"><slot /></div>
    <footer v-if="slots.footer" data-slot="footer" :class="['card-footer', ui?.footer]"><slot name="footer" /></footer>
  </component>
</template>

<style scoped src="./styles/Card.css"></style>
