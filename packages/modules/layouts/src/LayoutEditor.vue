<script setup lang="ts">
import { computed, markRaw, toRef, useTemplateRef } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { useFitLevel, useShortcuts } from '@curlytail/pegboard'
import { DockDropZones, DockGroup, DockSheet, DockSide, SIDES } from '@curlytail/pegboard/docks'
import type { DockPanel } from '@curlytail/pegboard/docks'
import BottomBar from './bars/BottomBar.vue'
import NameBar from './bars/NameBar.vue'
import ToolBar from './bars/ToolBar.vue'
import ViewBar from './bars/ViewBar.vue'
import LayoutCanvas from './canvas/LayoutCanvas.vue'
import SlotPopover from './canvas/SlotPopover.vue'
import VariantLine from './canvas/VariantLine.vue'
import { createLayoutEditor, provideLayoutEditor } from './editor/useLayoutEditor'
import type { LayoutEditorProps } from './editor/useLayoutEditor'
import InsertTab from './panels/InsertTab.vue'
import JsonPanel from './panels/JsonPanel.vue'
import SlotsActions from './panels/SlotsActions.vue'
import SlotsPanel from './panels/SlotsPanel.vue'
import './layoutIcons'

defineOptions({ name: 'LayoutEditor' })
const props = defineProps<LayoutEditorProps>()
const emit = defineEmits<{ 'update:layout': [layout: LayoutDefinition] }>()
defineSlots<{
  leading?(props: { compact: boolean }): unknown
  top?(props: { layout: LayoutDefinition; apply: (next: LayoutDefinition) => void; compact: boolean }): unknown
  trailing?(props: { layout: LayoutDefinition; apply: (next: LayoutDefinition) => void; compact: boolean }): unknown
}>()

const PANELS: DockPanel[] = [
  {
    id: 'insert',
    label: 'Insert',
    icon: 'i-lucide-square-plus',
    side: 'start',
    group: 'build',
    key: 'i',
    open: true,
    width: '20rem',
    component: markRaw(InsertTab),
  },
  {
    id: 'slots',
    label: 'Slots',
    icon: 'i-lucide-rows-3',
    side: 'start',
    group: 'build',
    key: 's',
    width: '22rem',
    component: markRaw(SlotsPanel),
    actions: markRaw(SlotsActions),
  },
  { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', key: 'j', width: '26rem', component: markRaw(JsonPanel) },
]
// The JSON is Full's.
const panelsFor = (simple: boolean): DockPanel[] => PANELS.filter((panel) => !simple || panel.id !== 'json')

const editor = createLayoutEditor(props, { write: (next) => emit('update:layout', next), panels: panelsFor })
provideLayoutEditor(editor)
const panels = computed(() => panelsFor(editor.simple))
const docks = editor.docks
const apply = (next: LayoutDefinition) => editor.apply(next)

useShortcuts(() => [
  ...editor.history.shortcuts,
  { keys: ['escape'], run: () => (editor.selected = undefined), when: () => !!editor.selected, label: 'Select no slot' },
  { keys: ['delete'], also: [['backspace']], run: editor.removeSelected, when: () => !!editor.selected && !editor.editing, label: 'Delete the slot' },
  ...panels.value.map((panel) => ({ keys: [panel.key!], run: () => docks.togglePanel(panel.id), label: `Show or hide ${panel.label}` })),
])

// The bars along the top fold a step at a time until they fit side by side (the package's README says what each folds).
const root = useTemplateRef<HTMLElement>('root')
useFitLevel({ levels: 7, root: () => root.value, selector: '[data-top-bar]', level: toRef(editor, 'compact') })

const clearOf = (taken: string) => (parseFloat(taken) ? `calc(${taken} + 0.75rem)` : '0px')
const insets = computed(() => ({ insetInlineStart: clearOf(docks.inset.value.start), insetInlineEnd: clearOf(docks.inset.value.end) }))
</script>

<template>
  <div ref="root" class="layout-editor editor-stage">
    <div class="layout-editor-room" :style="insets">
      <div class="layout-editor-hint"><VariantLine /></div>
      <LayoutCanvas />
    </div>
    <DockSide v-for="side in SIDES" :key="side" :docks="docks" :side="side" class="layout-editor-dock" :class="`layout-editor-dock-${side}`">
      <template #group="{ group }">
        <DockGroup v-slot="{ panel }" :docks="docks" :group="group">
          <div class="layout-editor-panel"><component :is="panel.component" /></div>
        </DockGroup>
      </template>
    </DockSide>
    <DockSheet v-slot="{ panel }" :docks="docks">
      <div class="layout-editor-panel"><component :is="panel.component" /></div>
    </DockSheet>
    <DockDropZones :docks="docks" />
    <div class="layout-editor-top">
      <NameBar><slot name="leading" :compact="editor.compact >= 5" /></NameBar>
      <div class="layout-editor-top-middle">
        <ViewBar />
        <slot name="top" :layout="editor.layout" :apply="apply" :compact="editor.compact >= 1" />
      </div>
      <ToolBar><slot name="trailing" :layout="editor.layout" :apply="apply" :compact="editor.compact >= 5" /></ToolBar>
    </div>
    <div class="layout-editor-bottom" :style="insets">
      <BottomBar :panels="panels" />
    </div>
    <SlotPopover :hidden="editor.variantsOpen || (docks.sheet.value && !!docks.sheetPanel.value)" />
  </div>
</template>

<style scoped>
.layout-editor {
  position: relative;
  height: 100dvh;
  overflow: hidden;
}

.layout-editor-room {
  position: absolute;
  inset-block: 0;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding: 4.5rem 1.5rem 5.5rem;
}

.layout-editor-hint {
  display: flex;
  justify-content: center;
}

.layout-editor-hint:not(:empty) {
  margin-bottom: 0.75rem;
}

.layout-editor-dock {
  position: absolute;
  inset-block: 3.75rem 0.75rem;
  max-width: calc(100vw - 1.5rem);
}

.layout-editor-dock-start {
  inset-inline-start: 0.75rem;
}

.layout-editor-dock-end {
  inset-inline-end: 0.75rem;
}

.layout-editor-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}

.layout-editor-top {
  position: absolute;
  inset: 0.75rem 0.75rem auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.5rem;
  align-items: start;
  pointer-events: none;
}

.layout-editor-top > * {
  pointer-events: auto;
}

.layout-editor-top > :first-child {
  justify-self: start;
}

.layout-editor-top > :last-child {
  justify-self: end;
}

.layout-editor-top-middle {
  display: flex;
  gap: 0.5rem;
  align-items: start;
}

.layout-editor-bottom {
  position: absolute;
  bottom: 0.75rem;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.layout-editor-bottom > * {
  pointer-events: auto;
}
</style>
