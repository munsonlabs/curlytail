<script setup lang="ts">
import { ToolbarButton } from 'reka-ui'
import BaseButton from '../../base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../base/BaseTooltip/BaseTooltip.vue'
import { useTipPlacement } from './scripts/toolbarTips'
import type { EditorToolbarButtonProps } from './scripts/EditorToolbarButton.types'

defineProps<EditorToolbarButtonProps>()
const tipPlacement = useTipPlacement()
</script>

<template>
  <BaseTooltip :text="tip ?? (showLabel ? undefined : label)" :kbds="kbds" :content="tipPlacement">
    <ToolbarButton as-child :disabled="disabled">
      <BaseButton
        :icon="icon"
        :label="showLabel ? label : undefined"
        :aria-label="showLabel ? undefined : label"
        :disabled="disabled"
        color="neutral"
        variant="ghost"
      />
    </ToolbarButton>
  </BaseTooltip>
</template>
