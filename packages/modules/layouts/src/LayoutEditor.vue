<script setup lang="ts">
import { computed, markRaw, toRef, useTemplateRef } from 'vue'
import type { LayoutDefinition } from '@curlytail/core'
import { BaseIcon, returnTo, spawnFrom, useFitLevel, useShortcuts } from '@curlytail/pegboard'
import { DockDropZones, DockGroup, DockSheet, DockSide, SIDES } from '@curlytail/pegboard/docks'
import type { DockPanel } from '@curlytail/pegboard/docks'
import BottomBar from './bars/BottomBar.vue'
import NameBar from './bars/NameBar.vue'
import ToolBar from './bars/ToolBar.vue'
import ViewBar from './bars/ViewBar.vue'
import LayoutCanvas from './canvas/LayoutCanvas.vue'
import SlotPopover from './canvas/SlotPopover.vue'
import VariantLine from './canvas/VariantLine.vue'
import { variantHint } from './canvas/variantHint'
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

// A side opening grows out of the button of the panel opened last on it, and shrinks back into it as it closes.
const buttonOf = (side: (typeof SIDES)[number]) => document.querySelector(`[data-panel-button="${docks.lastToggled[side]}"]`)?.getBoundingClientRect()

// The canvas is the whole window under the panels and bars, the one stage, scrolling all of it: what the docks take,
// and the variant's hint under the bars, is room round the frame, not less canvas.
const clearOf = (taken: string) => (parseFloat(taken) ? `calc(${taken} + 2.25rem)` : '1.5rem')
const hinted = computed(() => !editor.simple && !!variantHint(editor.layout, editor.pinned, editor.drawnWith))
const room = computed(() => ({
  paddingInlineStart: clearOf(docks.inset.value.start),
  paddingInlineEnd: clearOf(docks.inset.value.end),
  paddingTop: hinted.value ? '7.25rem' : '4.5rem',
}))
</script>

<template>
  <div ref="root" class="layout-editor">
    <div class="layout-editor-room editor-stage" :style="room">
      <LayoutCanvas />
    </div>
    <div class="layout-editor-hint"><VariantLine /></div>
    <Transition
      v-for="side in SIDES"
      :key="side"
      :css="false"
      @enter="(element, done) => spawnFrom(element, buttonOf(side), done)"
      @leave="(element, done) => returnTo(element, buttonOf(side), done)"
    >
      <DockSide v-if="docks.openOn(side)" :docks="docks" :side="side" class="layout-editor-dock" :class="`layout-editor-dock-${side}`">
        <template #group="{ group }">
          <DockGroup v-slot="{ panel }" :docks="docks" :group="group">
            <div class="layout-editor-panel"><component :is="panel.component" /></div>
          </DockGroup>
        </template>
      </DockSide>
    </Transition>
    <DockSheet v-slot="{ panel }" :docks="docks">
      <div class="layout-editor-panel"><component :is="panel.component" /></div>
    </DockSheet>
    <DockDropZones :docks="docks">
      <template #ghost="{ panel }">
        <span class="layout-editor-drag"
          ><BaseIcon v-if="panel?.icon" :name="panel.icon" class="layout-editor-drag-icon" />{{ panel?.label ?? panel?.id }}</span
        >
      </template>
    </DockDropZones>
    <div class="layout-editor-top">
      <NameBar><slot name="leading" :compact="editor.compact >= 5" /></NameBar>
      <div class="layout-editor-top-middle">
        <ViewBar />
        <slot name="top" :layout="editor.layout" :apply="apply" :compact="editor.compact >= 1" />
      </div>
      <ToolBar><slot name="trailing" :layout="editor.layout" :apply="apply" :compact="editor.compact >= 5" /></ToolBar>
    </div>
    <div class="layout-editor-bottom">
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
  background-color: var(--editor-stage);
}

.layout-editor-room {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  overflow: auto;
  padding-bottom: 5.5rem;
}

/* Pinned under the bars, the page scrolling under it, the room above the frame leaving it clear of the frame's tag. */
.layout-editor-hint {
  position: absolute;
  inset: 3.75rem 0.75rem auto;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.layout-editor-hint > * {
  pointer-events: auto;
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

.layout-editor-drag {
  display: flex;
  gap: 0.375rem;
  align-items: center;
}

.layout-editor-drag-icon {
  width: 0.875rem;
  height: 0.875rem;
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
  inset-inline: 0;
  bottom: 0.75rem;
  display: flex;
  justify-content: center;
  pointer-events: none;
}

.layout-editor-bottom > * {
  pointer-events: auto;
}
</style>
