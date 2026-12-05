<script setup lang="ts">
import { computed } from 'vue'
import { DialogDescription, DialogTitle, VisuallyHidden } from 'reka-ui'
import type { BaseDialogParts } from '../../../types/base'

// A dialog's title and description, drawn; or, `unseen`, said only to a screen reader: those it doesn't draw, or all.
const props = defineProps<{ title?: string; description?: string; unseen?: 'missing' | 'all'; ui?: BaseDialogParts }>()
const slots = defineSlots<{ title?: () => unknown; description?: () => unknown }>()

const titled = computed(() => !!(props.title || slots.title))
const described = computed(() => !!(props.description || slots.description))
const hidesTitle = computed(() => props.unseen === 'all' || (props.unseen === 'missing' && !titled.value))
const hidesDescription = computed(() => props.unseen === 'all' || (props.unseen === 'missing' && !described.value))
</script>

<template>
  <VisuallyHidden v-if="hidesTitle || hidesDescription">
    <DialogTitle v-if="hidesTitle"
      ><slot name="title">{{ title }}</slot></DialogTitle
    >
    <DialogDescription v-if="hidesDescription"
      ><slot name="description">{{ description }}</slot></DialogDescription
    >
  </VisuallyHidden>
  <div v-else-if="!unseen && (titled || described)" data-slot="wrapper" :class="['base-dialog-heading', ui?.wrapper]">
    <DialogTitle v-if="titled" data-slot="title" :class="['base-dialog-title', ui?.title]"
      ><slot name="title">{{ title }}</slot></DialogTitle
    >
    <DialogDescription v-if="described" data-slot="description" :class="['base-dialog-description', ui?.description]">
      <slot name="description">{{ description }}</slot>
    </DialogDescription>
  </div>
</template>

<style scoped src="./styles/BaseDialogHeading.css"></style>
