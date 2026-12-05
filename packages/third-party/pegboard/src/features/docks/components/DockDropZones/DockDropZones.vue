<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { useDirection } from 'reka-ui'
import { sideAsDrawn } from '../../../../composables/useDrawnSide'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { DockDropZone } from '../../../../types/docks'
import type { DockDropZonesProps } from './scripts/DockDropZones.types'

const props = defineProps<DockDropZonesProps>()
const docks = reactive(props.docks)
const labels = useLabels()
const direction = useDirection()
const drag = computed(() => docks.panelDrag)
const panel = computed(() => drag.value && docks.panelList.find((each) => each.id === drag.value?.id))
const px = (value: number) => `${Math.round(value)}px`

const places = computed(() => drag.value?.zones.filter((zone) => zone.line === undefined) ?? [])
const target = computed(() => drag.value?.target)
const targetLabel = computed(() => {
  const to = target.value?.to
  if (!to || 'floating' in to) return ''
  return 'tab' in to
    ? labels.value.dockAddAsTab
    : fillLabel(labels.value.dockOnEmptySide, { side: labels.value[sideAsDrawn(to.side, direction.value === 'rtl')] })
})

// Where it last was: with no target it fades there, rather than flying off.
const last = ref<DockDropZone>()
watch(target, (now) => now && (last.value = now))
watch(drag, (now) => now || (last.value = undefined))
/** The highlight's place: the target's box, or a line where it splits. One element, so it glides between them. */
const shown = computed(() => target.value ?? last.value)
const highlight = computed(() => {
  if (!shown.value) return {}
  const { left, top, width, height } = shown.value.rect
  const line = shown.value.line
  return {
    left: px(left),
    top: px(line !== undefined ? line - 1.5 : top),
    width: px(width),
    height: px(line !== undefined ? 3 : height),
  }
})
</script>

<template>
  <div v-if="drag" data-slot="root" class="dock-drop-zones" data-dock-drop-zones>
    <div
      v-for="(zone, i) in places"
      :key="i"
      data-slot="place"
      :class="['dock-drop-zones-place', ui?.place]"
      :style="{ left: px(zone.rect.left), top: px(zone.rect.top), width: px(zone.rect.width), height: px(zone.rect.height) }"
    />
    <div
      data-dock-highlight
      data-slot="highlight"
      :class="['dock-drop-zones-highlight', ui?.highlight]"
      :data-shown="target ? true : undefined"
      :data-placed="shown ? true : undefined"
      :data-line="shown?.line !== undefined || undefined"
      :style="highlight"
    >
      <span v-if="target && target.line === undefined" data-slot="label" :class="['dock-drop-zones-label', ui?.label]">{{ targetLabel }}</span>
    </div>
    <div class="dock-drop-zones-ghost" :style="{ left: px(drag.x + 12), top: px(drag.y + 12) }">
      <slot name="ghost" :panel="panel">
        <span data-slot="ghost" :class="['dock-drop-zones-ghost-label', ui?.ghost]">{{ panel?.label ?? panel?.id }}</span>
      </slot>
    </div>
  </div>
</template>

<style scoped src="./styles/DockDropZones.css"></style>
