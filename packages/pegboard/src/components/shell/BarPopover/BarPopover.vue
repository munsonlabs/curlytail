<script setup lang="ts">
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BasePopover from '../../base/BasePopover/BasePopover.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useNarrowScreen } from '../../../composables/useNarrowScreen'
import EditorSheet from '../../overlays/EditorSheet/EditorSheet.vue'
import type { BarPopoverProps } from './scripts/BarPopover.types'

withDefaults(defineProps<BarPopoverProps>(), {
  side: 'top',
  width: '22rem',
})
const open = defineModel<boolean>('open', { default: false })
const narrow = useNarrowScreen()
</script>

<template>
  <template v-if="narrow">
    <BaseButton
      :icon="icon"
      size="md"
      :color="active ? 'warning' : 'neutral'"
      :variant="active ? 'soft' : 'ghost'"
      :aria-label="label"
      :data-dot="dot || undefined"
      :class="['bar-popover-button', ui?.button]"
      @click="open = !open"
    />
    <EditorSheet v-model:open="open" :title="label">
      <template #body><slot /></template>
    </EditorSheet>
  </template>
  <BasePopover v-else v-model:open="open" :content="{ side, sideOffset: 10 }">
    <BaseTooltip :text="tip ?? label" :kbds="kbds">
      <BaseButton
        :icon="icon"
        size="md"
        :color="active ? 'warning' : 'neutral'"
        :variant="active ? 'soft' : 'ghost'"
        :aria-label="label"
        :data-dot="dot || undefined"
        :class="['bar-popover-button', ui?.button]"
      />
    </BaseTooltip>
    <template #content>
      <div data-slot="content" :class="['bar-popover-content', ui?.content]" :style="{ maxWidth: width }">
        <slot />
      </div>
    </template>
  </BasePopover>
</template>

<style scoped src="./styles/BarPopover.css"></style>
