<script setup lang="ts">
import { computed, unref } from 'vue'
import BaseButton from '../../../../components/base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../../../components/base/BaseTooltip/BaseTooltip.vue'
import { useDrawnSide } from '../../../../composables/useDrawnSide'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { DockPlace } from '../../../../types/docks'
import type { DockPlaceButtonProps } from './scripts/DockPlaceButton.types'

const props = withDefaults(defineProps<DockPlaceButtonProps>(), {
  side: 'end',
})
const labels = useLabels()
// Named and drawn as it's seen: the end side is on the right, and right to left on the left.
const seenSide = useDrawnSide(() => props.side)
const floating = computed(() => props.docks.isFloating(props.id))
// `useDocks()`'s answer, or it wrapped in `reactive()`, as DockSide and DockGroup take it.
const label = computed(() => unref(props.docks.panelList).find((panel) => panel.id === props.id)?.label ?? props.id)
const tip = computed(() => (floating.value ? fillLabel(labels.value.dockOnSide, { side: labels.value[seenSide.value] }) : labels.value.dockFloat))
const name = computed(() =>
  floating.value
    ? fillLabel(labels.value.dockPanelOnSide, { panel: label.value, side: labels.value[seenSide.value] })
    : fillLabel(labels.value.dockFloatPanelBySelection, { panel: label.value }),
)
function toggle() {
  const dockedAt: DockPlace = { side: props.side, at: unref(props.docks.docks)[props.side].length }
  props.docks.movePanel(props.id, floating.value ? dockedAt : { floating: true })
}
</script>

<template>
  <BaseTooltip :text="tip">
    <BaseButton
      :icon="floating ? `i-lucide-panel-${seenSide}` : 'i-lucide-picture-in-picture-2'"
      size="xs"
      color="neutral"
      variant="ghost"
      :aria-label="name"
      @click="toggle"
    />
  </BaseTooltip>
</template>
