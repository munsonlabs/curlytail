<script setup lang="ts">
import { computed, reactive } from 'vue'
import EditorPanelHead from '../../../../components/shell/EditorPanelHead/EditorPanelHead.vue'
import EditorSurface from '../../../../components/shell/EditorSurface/EditorSurface.vue'
import { startPanelDrag } from '../../scripts/panelDrag'
import BaseButton from '../../../../components/base/BaseButton/BaseButton.vue'
import BaseTooltip from '../../../../components/base/BaseTooltip/BaseTooltip.vue'
import { fillLabel, useLabels } from '../../../../composables/useLabels'
import type { DockGroupProps } from './scripts/DockGroup.types'

const props = defineProps<DockGroupProps>()
const labels = useLabels()
const docks = reactive(props.docks)
const active = computed(() => props.group.active)
const others = computed(() => props.group.panels.filter((panel) => panel.id !== active.value.id))
const close = () => (docks.panels[active.value.id] = false)
const dragHead = (event: PointerEvent) => startPanelDrag(props.docks, active.value.id, event)
</script>

<template>
  <EditorSurface :data-tour="`panel-${active.id}`" data-slot="root" class="dock-group" as="aside">
    <EditorPanelHead
      v-if="active.head !== false"
      :icon="active.icon"
      data-slot="head"
      :class="['dock-group-head', ui?.head]"
      :title="labels.dockDragHint"
      @pointerdown="dragHead"
    >
      <span data-slot="title" :class="['dock-group-title', ui?.title]">{{ active.label }}</span>
      <template #actions>
        <span data-slot="actions" :class="['dock-group-actions', ui?.actions]" @pointerdown.stop>
          <span
            v-if="others.length"
            data-slot="tabs"
            :class="['dock-group-tabs', ui?.tabs]"
            role="tablist"
            :aria-label="fillLabel(labels.dockGroupTabs, { panel: active.label ?? active.id })"
          >
            <BaseTooltip v-for="other in others" :key="other.id" :text="other.label" :kbds="other.key ? [other.key] : undefined">
              <BaseButton
                :icon="other.icon"
                size="xs"
                color="neutral"
                variant="ghost"
                role="tab"
                :aria-selected="false"
                :aria-label="other.label"
                @click="docks.showPanel(other.id)"
              />
            </BaseTooltip>
          </span>
          <slot name="actions" :panel="active">
            <component :is="active.actions" v-if="active.actions" />
          </slot>
          <BaseTooltip v-if="active.float !== undefined" :text="labels.dockFloat">
            <BaseButton
              icon="i-lucide-picture-in-picture-2"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="fillLabel(labels.dockFloatPanel, { panel: active.label ?? active.id })"
              @click="docks.movePanel(active.id, { floating: true })"
            />
          </BaseTooltip>
          <BaseTooltip :text="labels.close" :kbds="active.key ? [active.key] : undefined">
            <BaseButton
              icon="i-lucide-x"
              size="xs"
              color="neutral"
              variant="ghost"
              :aria-label="fillLabel(labels.dockClosePanel, { panel: active.label ?? active.id })"
              @click="close"
            />
          </BaseTooltip>
        </span>
      </template>
    </EditorPanelHead>
    <slot :panel="active">
      <component :is="active.component" :key="active.id" />
    </slot>
  </EditorSurface>
</template>

<style scoped src="./styles/DockGroup.css"></style>
