<script setup lang="ts">
import { ref } from 'vue'
import { useLabels } from '../../../../composables/useLabels'
import type { WidthHandleProps } from './scripts/WidthHandle.types'

const props = withDefaults(defineProps<WidthHandleProps>(), {
  side: 'left',
  valueText: '',
})
const width = defineModel<number>('width', { required: true })
const emit = defineEmits<{
  release: []
  step: [direction: number]
}>()
const labels = useLabels()

const held = ref(false)

function grab(event: PointerEvent) {
  const handle = event.currentTarget as HTMLElement
  const from = { x: event.clientX, width: width.value }
  const outwards = props.side === 'left' ? -1 : 1
  handle.setPointerCapture(event.pointerId)
  held.value = true
  const move = (moved: PointerEvent) => (width.value = from.width + (moved.clientX - from.x) * outwards)
  const letGo = () => {
    held.value = false
    handle.removeEventListener('pointermove', move)
    handle.removeEventListener('pointerup', letGo)
    handle.removeEventListener('pointercancel', letGo)
    emit('release')
  }
  handle.addEventListener('pointermove', move)
  handle.addEventListener('pointerup', letGo)
  handle.addEventListener('pointercancel', letGo)
}

// Wider is away from the thing: left on a left edge, right on a right one.
const wider = props.side === 'left' ? 'ArrowLeft' : 'ArrowRight'
const narrower = props.side === 'left' ? 'ArrowRight' : 'ArrowLeft'
function key(event: KeyboardEvent) {
  if (event.key !== wider && event.key !== narrower) return
  event.preventDefault()
  emit('step', event.key === wider ? 1 : -1)
}
</script>

<template>
  <button
    type="button"
    data-slot="root"
    class="width-handle"
    :data-held="held || undefined"
    role="slider"
    :aria-label="label ?? labels.widthHandleLabel"
    :aria-valuenow="Math.round(width)"
    :aria-valuetext="valueText || undefined"
    aria-orientation="horizontal"
    @pointerdown.prevent="grab"
    @keydown="key"
  />
</template>

<style scoped src="./styles/WidthHandle.css"></style>
