<script setup lang="ts">
import { computed, markRaw, useTemplateRef, watch } from 'vue'
import type { Definition, Kit } from '@curlytail/core'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorChoice, EditorPill, StageFrame } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { DockDropZones, DockFloating, DockGroup, DockPlaceButton, DockSheet, DockSide, SIDES } from '@curlytail/pegboard/docks'
import type { DockPanel } from '@curlytail/pegboard/docks'
import StudioCanvas from './canvas/StudioCanvas.vue'
import ActionsPopover from './canvas/ActionsPopover.vue'
import ContextPopover from './canvas/ContextPopover.vue'
import { FRAME_MODES, POINTERS, SCHEMES, WIDTHS } from './canvas/options'
import IssuesButton from './json/IssuesButton.vue'
import JsonPanel from './json/JsonPanel.vue'
import PropsPanel from './props/PropsPanel.vue'
import { createStudio, provideStudio } from './state/createStudio'
import './editorIcons'

defineOptions({ name: 'CurlytailStudio' })

const props = withDefaults(
  defineProps<{ kit: Kit; widgets: readonly Definition[]; samples?: readonly unknown[]; selectedId?: string; context?: Record<string, unknown> }>(),
  {
    samples: () => [],
    selectedId: undefined,
    context: undefined,
  },
)
const emit = defineEmits<{
  'update:widgets': [widgets: readonly Definition[]]
  'update:selectedId': [id: string | undefined]
  'update:samples': [samples: readonly unknown[]]
}>()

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
  { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', open: true, component: markRaw(JsonPanel) },
]

const studio = createStudio(props, { emit, panels: PANELS })
provideStudio(studio)
watch(
  () => props.selectedId,
  (id) => id !== undefined && id !== studio.selectedId && studio.select(id),
)

const choice = <Value extends string | number>(read: () => Value, write: (value: Value) => void) =>
  computed({ get: read, set: (value: string | number) => write(value as Value) })
const width = choice(
  () => studio.width,
  (value) => (studio.width = value),
)
const scheme = choice(
  () => studio.scheme,
  (value) => (studio.scheme = value),
)
const frameMode = choice(
  () => studio.frameMode,
  (value) => (studio.frameMode = value),
)
const pointer = choice(
  () => studio.pointer,
  (value) => (studio.pointer = value),
)
const widthItems = WIDTHS.map((each) => ({ ...each, tip: `${each.label}, ${each.value}px` }))
const nameOf = (widget?: Definition) => (widget ? (widget.name ?? widget.id) : 'No widget')

function removeOpen() {
  const before = studio.widgets
  const removed = studio.selected
  if (!removed) return
  studio.removeWidget()
  studio.notify.undoable(`Deleted “${nameOf(removed)}”`, () => {
    studio.setWidgets(before)
    studio.select(removed.id)
  })
}

const widgetItems = computed((): BaseMenuItem[][] => {
  const at = studio.widgets.findIndex((widget) => widget.id === studio.selectedId)
  return [
    studio.widgets.map((widget) => ({
      label: nameOf(widget),
      description: studio.changed.includes(widget.id) ? 'Changed' : undefined,
      type: 'checkbox',
      checked: widget.id === studio.selectedId,
      onSelect: () => studio.select(widget.id),
    })),
    [
      { label: 'Move earlier', icon: 'i-lucide-arrow-up', disabled: at <= 0, onSelect: () => studio.moveWidget(-1) },
      {
        label: 'Move later',
        icon: 'i-lucide-arrow-down',
        disabled: at < 0 || at === studio.widgets.length - 1,
        onSelect: () => studio.moveWidget(1),
      },
      { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', disabled: at < 0, onSelect: removeOpen },
    ],
  ]
})

const docks = studio.docks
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
      <IssuesButton />
      <BaseSeparator orientation="vertical" />
      <BaseTooltip v-for="panel in PANELS" :key="panel.id" :text="panel.label">
        <BaseButton
          :icon="panel.icon"
          :color="studio.shown(panel.id) ? 'primary' : 'neutral'"
          variant="ghost"
          :aria-label="panel.label"
          :aria-pressed="studio.shown(panel.id)"
          @click="studio.togglePanel(panel.id)"
        />
      </BaseTooltip>
    </EditorPill>
    <div ref="work" class="studio-work">
      <StageFrame as="main" class="studio-stage" :style="stageInset">
        <template #tools>
          <EditorChoice v-model="frameMode" :items="FRAME_MODES" label="Frames" as="menu" />
          <BaseSeparator orientation="vertical" />
          <EditorChoice v-model="width" :items="widthItems" label="Width" />
          <BaseSeparator orientation="vertical" />
          <EditorChoice v-model="scheme" :items="SCHEMES" label="Light or dark" />
          <BaseSeparator orientation="vertical" />
          <BaseDropdownMenu :items="studio.zoomMenu" :content="{ align: 'end' }">
            <BaseButton class="studio-zoom" :label="`${Math.round(studio.scale * 100)}%`" color="neutral" variant="ghost" aria-label="Zoom" />
          </BaseDropdownMenu>
        </template>
        <StudioCanvas />
        <template #foot>
          <EditorChoice v-model="pointer" :items="POINTERS" label="Pointer" />
          <BaseSeparator orientation="vertical" />
          <ContextPopover v-if="studio.readerContext" :context="studio.context" />
          <ActionsPopover />
        </template>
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
