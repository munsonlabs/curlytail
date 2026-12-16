<script setup lang="ts">
import { computed } from 'vue'
import { BarPopover, BaseButton, BaseSelect } from '@curlytail/pegboard'
import { FRAME_MODES } from '../canvas/options'
import { useEditor } from '../state/createEditor'

const editor = useEditor()
const mode = computed(() => FRAME_MODES.find((each) => each.value === editor.frameMode) ?? FRAME_MODES[0]!)
</script>

<template>
  <BarPopover :icon="mode.icon" label="Frames" :tip="`Frames: ${mode.label}`" :ui="{ button: 'frames-popover-button' }">
    <div class="frames-popover">
      <p class="editor-label">Frames</p>
      <BaseButton
        v-for="each in FRAME_MODES"
        :key="each.value"
        :icon="each.icon"
        :label="each.label"
        size="sm"
        color="neutral"
        :variant="editor.frameMode === each.value ? 'soft' : 'ghost'"
        :aria-pressed="editor.frameMode === each.value"
        @click="editor.frameMode = each.value"
      />
      <template v-if="editor.themes.length > 1">
        <p class="editor-label frames-popover-theme-label">Kit theme</p>
        <BaseSelect
          :model-value="editor.theme ?? editor.themes[0]!.value"
          :items="editor.themes"
          size="sm"
          aria-label="Kit theme"
          @update:model-value="editor.theme = String($event)"
        />
      </template>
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

.frames-popover-theme-label {
  margin-top: 0.5rem;
}
</style>
