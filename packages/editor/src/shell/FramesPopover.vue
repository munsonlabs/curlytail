<script setup lang="ts">
import { computed } from 'vue'
import { BarPopover, BaseButton, BaseCaption } from '@curlytail/pegboard'
import { FRAME_MODES } from '../canvas/options'
import { useStudio } from '../state/createStudio'

const studio = useStudio()
const mode = computed(() => FRAME_MODES.find((each) => each.value === studio.frameMode) ?? FRAME_MODES[0]!)
</script>

<template>
  <BarPopover :icon="mode.icon" label="Frames" :tip="`Frames: ${mode.label}`" :ui="{ button: 'frames-popover-button' }">
    <div class="frames-popover">
      <BaseCaption text="What the canvas draws side by side" />
      <BaseButton
        v-for="each in FRAME_MODES"
        :key="each.value"
        :icon="each.icon"
        :label="each.label"
        size="sm"
        color="neutral"
        :variant="studio.frameMode === each.value ? 'soft' : 'ghost'"
        :aria-pressed="studio.frameMode === each.value"
        @click="studio.frameMode = each.value"
      />
    </div>
  </BarPopover>
</template>

<style scoped>
.frames-popover {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 14rem;
}
</style>
