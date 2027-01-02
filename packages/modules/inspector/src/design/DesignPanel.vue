<script setup lang="ts">
import { computed } from 'vue'
import { isComponent } from '@curlytail/core/definitions'
import { useEditor } from '@curlytail/editor'
import { BaseButton, BaseCaption, BaseDropdownMenu, BaseKbd } from '@curlytail/pegboard'
import DesignHead from './DesignHead.vue'
import { designPanelItems } from './designMenu'
import SelectionPanel from './SelectionPanel.vue'
import WidgetSettings from './WidgetSettings.vue'

const editor = useEditor()
const component = computed(() => !!editor.selected && isComponent(editor.selected))
const more = computed(() => [designPanelItems(editor)])
</script>

<template>
  <div class="design-panel">
    <SelectionPanel v-if="editor.node && editor.pointer === 'select'" />
    <template v-else>
      <DesignHead :icon="component ? 'i-lucide-puzzle' : 'i-lucide-layout-template'">
        <span class="design-panel-name">{{ editor.selected?.name ?? editor.selected?.id }}</span>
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
        <BaseButton label="Theme" icon="i-lucide-palette" size="xs" color="neutral" variant="soft" @click="editor.showPanel('theme')">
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
