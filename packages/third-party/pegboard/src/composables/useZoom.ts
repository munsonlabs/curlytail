import { computed, ref } from 'vue'
import type { BaseMenuItem } from '../types/base'
import type { Zoom } from '../types/canvas'
import type { ScriptDocs } from '../types/docs'
import type { Shortcut } from '../types/keys'

/** The scales a canvas steps through, from a quarter to three times its size: the ends `useCanvasView` pinches between. */
export const ZOOMS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3]

/**
 * How big a canvas draws: a set scale, 100% to start, or `fit` to follow the room (`fitScale`, which the canvas
 * measures). `zoomIn` and `zoomOut` step along `steps` from the scale it's at, stopping at either end; `shortcuts` are
 * a design tool's keys for them, for `useShortcuts` (⌘+, ⌘−, ⌘0 for 100%, ⇧1 to fit); `menu` the same as menu items.
 */
export function useZoom({ steps = ZOOMS, start = 1 }: { steps?: number[]; start?: Zoom } = {}) {
  const zoom = ref<Zoom>(start)
  const fitScale = ref(1)
  const scale = computed(() => (zoom.value === 'fit' ? fitScale.value : zoom.value))
  const zoomIn = () => (zoom.value = steps.find((step) => step > scale.value + 0.01) ?? steps[steps.length - 1])
  const zoomOut = () => (zoom.value = steps.findLast((step) => step < scale.value - 0.01) ?? steps[0])
  const fit = () => (zoom.value = 'fit')
  const actual = () => (zoom.value = 1)

  const shortcuts: Shortcut[] = [
    { keys: ['meta', '+'], also: [['meta', '=']], run: zoomIn, whileTyping: true, group: 'View', label: 'Zoom in' },
    { keys: ['meta', '-'], run: zoomOut, whileTyping: true, group: 'View', label: 'Zoom out' },
    { keys: ['meta', '0'], run: actual, whileTyping: true, group: 'View', label: 'Zoom to 100%' },
    { keys: ['shift', '1'], run: fit, group: 'View', label: 'Zoom to fit' },
  ]
  const menu = computed<BaseMenuItem[][]>(() => [
    [
      { label: 'Fit', kbds: ['shift', '1'], type: 'checkbox', checked: zoom.value === 'fit', onSelect: fit },
      ...steps
        .filter((step) => step >= 0.5 && step <= 2)
        .map((step): BaseMenuItem => ({
          label: `${step * 100}%`,
          ...(step === 1 && { kbds: ['meta', '0'] }),
          type: 'checkbox',
          checked: zoom.value === step,
          onSelect: () => (zoom.value = step),
        })),
    ],
    [
      { label: 'Zoom in', icon: 'i-lucide-zoom-in', kbds: ['meta', '+'], onSelect: zoomIn },
      { label: 'Zoom out', icon: 'i-lucide-zoom-out', kbds: ['meta', '-'], onSelect: zoomOut },
    ],
  ])
  return { zoom, fitScale, scale, zoomIn, zoomOut, fit, actual, shortcuts, menu }
}

export const docs: ScriptDocs = {
  useZoom: {
    howItWorks: [
      '`zoom` is either a number or `fit`. `scale` is that number, or `fitScale` when it’s `fit`; the canvas measures `fitScale` itself.',
      '`zoomIn` finds the first step in `steps` above the current scale, and `zoomOut` the last one below, so from a fitted 60% one press lands on 75%, not 160%.',
      '`shortcuts` and `menu` are ready-made data for `useShortcuts` and a `BaseDropdownMenu`, so every editor zooms the same way.',
    ],
    tryIt: 'Zoom with the bar, or ⌘+, ⌘−, ⌘0 and ⇧1.',
    usage: `<script setup lang="ts">
import { BaseButton, BaseDropdownMenu, EditorPill, useShortcuts, useZoom } from '@munsonlabs/pegboard'

const view = useZoom()
useShortcuts(view.shortcuts)
</script>

<template>
  <EditorPill>
    <BaseButton icon="i-lucide-zoom-out" color="neutral" variant="ghost" aria-label="Zoom out" @click="view.zoomOut" />
    <BaseDropdownMenu :items="view.menu.value">
      <BaseButton :label="Math.round(view.scale.value * 100) + '%'" color="neutral" variant="ghost" />
    </BaseDropdownMenu>
    <BaseButton icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" @click="view.zoomIn" />
  </EditorPill>
  <div :style="{ transform: 'scale(' + view.scale.value + ')' }">The canvas</div>
</template>`,
  },
}
