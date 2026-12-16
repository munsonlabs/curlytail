<script setup lang="ts">
import { useStudio } from '@curlytail/editor'
import { BaseEmpty } from '@curlytail/pegboard'
import SelectionPanel from './SelectionPanel.vue'
import WidgetSettings from './WidgetSettings.vue'

const studio = useStudio()
</script>

<template>
  <div class="design-panel">
    <SelectionPanel v-if="studio.node && studio.pointer === 'select'" />
    <template v-else>
      <WidgetSettings />
      <BaseEmpty
        icon="i-lucide-mouse-pointer-2"
        description="Select something on the canvas, or a layer, to edit it."
        :actions="[{ label: 'Theme', icon: 'i-lucide-palette', color: 'neutral', variant: 'soft', onClick: () => studio.showPanel('theme') }]"
        variant="none"
        size="sm"
      />
    </template>
  </div>
</template>

<style scoped>
.design-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
</style>
