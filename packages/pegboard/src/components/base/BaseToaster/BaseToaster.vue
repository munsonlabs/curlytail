<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { ToastPortal, ToastProvider, ToastViewport } from 'reka-ui'
import BaseToast from './BaseToast.vue'
import { useDrawnSide } from '../../../composables/useDrawnSide'
import { useLabels } from '../../../composables/useLabels'
import { usePortalTarget } from '../../../composables/usePortalTarget'
import { useToaster } from '../../../composables/useToaster'
import type { BaseToasterProps } from './scripts/BaseToaster.types'

const props = withDefaults(defineProps<BaseToasterProps>(), {
  position: 'bottom-end',
  duration: 5000,
  max: 5,
})
const { toasts, limit, remove } = useToaster()
const labels = useLabels()
const portalTarget = usePortalTarget()
watchEffect(() => (limit.value = props.max))
const swipeSide = useDrawnSide(() => (props.position.endsWith('start') ? 'start' : 'end'))

const swipeDirection = computed(() => {
  if (props.position === 'top-center') return 'up'
  if (props.position === 'bottom-center') return 'down'
  return swipeSide.value
})
</script>

<template>
  <ToastProvider :duration="duration" :label="label ?? labels.toast" :swipe-direction="swipeDirection">
    <slot />
    <BaseToast v-for="toast in toasts" :key="toast.id" :toast="toast" :ui="ui" @close="remove(toast.id)" />
    <ToastPortal :to="portalTarget">
      <ToastViewport :label="labels.toaster" data-slot="viewport" :class="['base-toaster', ui?.viewport]" :data-position="position" />
    </ToastPortal>
  </ToastProvider>
</template>

<style src="./styles/BaseToaster.viewport.css"></style>
