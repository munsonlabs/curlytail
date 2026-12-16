<script setup lang="ts">
import { computed } from 'vue'
import { isComponent } from '@curlytail/core/editing'
import { useStudio } from '@curlytail/editor'
import { BaseButton, BaseCaption, BaseDropdownMenu, BaseKbd } from '@curlytail/pegboard'
import DesignHead from './DesignHead.vue'
import { designPanelItems } from './designMenu'
import SelectionPanel from './SelectionPanel.vue'
import WidgetSettings from './WidgetSettings.vue'

const studio = useStudio()
const component = computed(() => !!studio.selected && isComponent(studio.selected))
const more = computed(() => [designPanelItems(studio)])
</script>

<template>
  <div class="design-panel">
    <SelectionPanel v-if="studio.node && studio.pointer === 'select'" />
    <template v-else>
      <DesignHead :icon="component ? 'i-lucide-puzzle' : 'i-lucide-layout-template'">
        <span class="design-panel-name">{{ studio.selected?.name ?? studio.selected?.id }}</span>
        <code class="design-panel-kind">{{ component ? 'component' : 'widget' }}</code>
        <template #actions>
          <BaseDropdownMenu :items="more" :content="{ align: 'end' }">
            <BaseButton icon="i-lucide-ellipsis" size="xs" color="neutral" variant="ghost" aria-label="More" />
          </BaseDropdownMenu>
        </template>
      </DesignHead>
      <WidgetSettings />
      <div class="design-panel-empty">
        <BaseCaption text="Select something on the canvas, or a layer, to edit it. The widget’s own look is in Theme." />
        <BaseButton label="Theme" icon="i-lucide-palette" size="xs" color="neutral" variant="soft" @click="studio.showPanel('theme')">
          <template #trailing><BaseKbd value="T" variant="soft" /></template>
        </BaseButton>
      </div>
    </template>
  </div>
</template>

<style scoped>
.design-panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.design-panel-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.design-panel-kind {
  color: var(--editor-text-dimmed);
  font-family: var(--editor-font-mono);
  font-size: 0.6875rem;
  font-weight: 400;
}

.design-panel-empty {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: flex-start;
  padding: 0.75rem;
}
</style>
