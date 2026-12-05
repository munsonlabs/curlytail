<script setup lang="ts">
import BaseIcon from '../BaseIcon/BaseIcon.vue'
import type { BaseCaptionProps } from './scripts/BaseCaption.types'

withDefaults(defineProps<BaseCaptionProps>(), { as: 'p', size: 'sm' })
</script>

<template>
  <component :is="as" data-slot="base" :class="['base-caption', ui?.base]" :data-size="size">
    <BaseIcon v-if="icon" :name="icon" data-slot="icon" :class="['base-caption-icon', ui?.icon]" />
    <span data-slot="text" :class="['base-caption-text', ui?.text]"
      ><slot>{{ text }}</slot></span
    >
  </component>
</template>

<style scoped src="./styles/BaseCaption.css"></style>
