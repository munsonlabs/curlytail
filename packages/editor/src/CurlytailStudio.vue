<script setup lang="ts">
import { computed, markRaw, useTemplateRef, watch } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorPill, StageFrame } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { DockDropZones, DockFloating, DockGroup, DockPlaceButton, DockSheet, DockSide, SIDES, useDocks } from '@curlytail/pegboard/docks'
import type { DockPanel } from '@curlytail/pegboard/docks'
import StudioCanvas from './canvas/StudioCanvas.vue'
import { sampleFor } from './canvas/sampleFor'
import IssuesCount from './json/IssuesCount.vue'
import IssuesList from './json/IssuesList.vue'
import JsonPanel from './json/JsonPanel.vue'
import PropsPanel from './props/PropsPanel.vue'
import { createStudio, provideStudio } from './state/createStudio'
import './editorIcons'

defineOptions({ name: 'CurlytailStudio' })

const props = withDefaults(defineProps<{ kit: Kit; widgets: readonly Definition[]; samples?: readonly unknown[]; selectedId?: string }>(), {
  samples: () => [],
  selectedId: undefined,
})
const emit = defineEmits<{ 'update:widgets': [widgets: readonly Definition[]]; 'update:selectedId': [id: string | undefined] }>()

const studio = createStudio({ kit: props.kit, widgets: props.widgets, selectedId: props.selectedId })
provideStudio(studio)
watch(
  () => studio.widgets,
  (widgets) => emit('update:widgets', widgets),
)
watch(
  () => studio.selectedId,
  (id) => emit('update:selectedId', id),
)

const sample = computed(() => sampleFor(studio.selected, props.samples))
const nameOf = (widget?: Definition) => (widget ? (widget.name ?? widget.id) : 'No widget')
const widgetItems = computed((): BaseMenuItem[] =>
  studio.widgets.map((widget) => ({
    label: nameOf(widget),
    type: 'checkbox',
    checked: widget.id === studio.selectedId,
    onSelect: () => studio.select(widget.id),
  })),
)

const PANELS: DockPanel[] = [
  {
    id: 'props',
    label: 'Props',
    icon: 'i-lucide-sliders-horizontal',
    side: 'end',
    open: true,
    fit: true,
    float: false,
    component: markRaw(PropsPanel),
  },
  {
    id: 'issues',
    label: 'Issues',
    icon: 'i-lucide-circle-alert',
    side: 'end',
    open: true,
    fit: true,
    component: markRaw(IssuesList),
    actions: markRaw(IssuesCount),
  },
  { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', open: true, component: markRaw(JsonPanel) },
]
// Below this many px between the sides, they float over the canvas rather than squeeze it.
const CANVAS_MIN = 520
const docks = useDocks({ panels: PANELS, storageKey: 'curlytail-editor', canvasMin: CANVAS_MIN })
const clearOf = (taken: string) => (parseFloat(taken) ? `calc(${taken} + 0.75rem)` : '0px')
const stageInset = computed(() => ({ insetInlineStart: clearOf(docks.inset.value.start), insetInlineEnd: clearOf(docks.inset.value.end) }))

const work = useTemplateRef<HTMLElement>('work')
const drawn = (selector: string) => work.value?.querySelector(`.studio-canvas ${selector}`) ?? undefined
const pickedElement = () => (studio.node ? drawn(`[data-node-id=${JSON.stringify(studio.node)}]`) : undefined) ?? drawn('[data-widget]')
</script>

<template>
  <div class="studio">
    <EditorPill class="studio-bar" role="toolbar" aria-label="Widget">
      <BaseDropdownMenu :items="widgetItems" :content="{ align: 'start' }">
        <BaseButton
          class="studio-widgets"
          :label="nameOf(studio.selected)"
          trailing-icon="i-lucide-chevrons-up-down"
          color="neutral"
          variant="ghost"
        />
      </BaseDropdownMenu>
      <BaseSeparator orientation="vertical" />
      <BaseTooltip text="Undo">
        <BaseButton
          class="studio-undo"
          icon="i-lucide-undo-2"
          color="neutral"
          variant="ghost"
          aria-label="Undo"
          :disabled="!studio.canUndo"
          @click="studio.undo"
        />
      </BaseTooltip>
      <BaseTooltip text="Redo">
        <BaseButton
          class="studio-redo"
          icon="i-lucide-redo-2"
          color="neutral"
          variant="ghost"
          aria-label="Redo"
          :disabled="!studio.canRedo"
          @click="studio.redo"
        />
      </BaseTooltip>
      <BaseSeparator orientation="vertical" />
      <BaseTooltip v-for="panel in PANELS" :key="panel.id" :text="panel.label">
        <BaseButton
          :icon="panel.icon"
          :color="docks.shown(panel.id) ? 'primary' : 'neutral'"
          variant="ghost"
          :aria-label="panel.label"
          :aria-pressed="docks.shown(panel.id)"
          @click="docks.togglePanel(panel.id)"
        />
      </BaseTooltip>
    </EditorPill>
    <div ref="work" class="studio-work">
      <StageFrame as="main" class="studio-stage" :style="stageInset">
        <StudioCanvas :data="sample" />
      </StageFrame>
      <DockSide v-for="side in SIDES" :key="side" :docks="docks" :side="side" class="studio-dock" :class="`studio-dock-${side}`">
        <template #group="{ group }">
          <DockGroup v-slot="{ panel }" :docks="docks" :group="group">
            <div class="studio-panel"><component :is="panel.component" /></div>
          </DockGroup>
        </template>
      </DockSide>
      <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="pickedElement">
        <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
          <template #actions><DockPlaceButton :id="panel.id" :docks="docks" /></template>
          <div class="studio-panel"><component :is="panel.component" /></div>
        </DockGroup>
      </DockFloating>
    </div>
    <DockSheet v-slot="{ panel }" :docks="docks">
      <div class="studio-panel"><component :is="panel.component" /></div>
    </DockSheet>
    <DockDropZones :docks="docks" />
  </div>
</template>

<style scoped>
.studio {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: 100dvh;
  padding: 0.75rem;
}

.studio-bar {
  align-self: flex-start;
}

.studio-work {
  position: relative;
  flex: 1;
  min-height: 0;
}

.studio-stage,
.studio-dock {
  position: absolute;
  inset-block: 0;
}

.studio-dock-start {
  inset-inline-start: 0;
}

.studio-dock-end {
  inset-inline-end: 0;
}

.studio-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}
</style>
