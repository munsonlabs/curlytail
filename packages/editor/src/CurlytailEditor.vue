<script setup lang="ts">
import { computed, markRaw, toRef, useTemplateRef, watch } from 'vue'
import { CommandPalette, ShortcutsSheet, useFitLevel, useShortcuts } from '@curlytail/pegboard'
import { DockFloating, DockGroup, DockLayout, DockPlaceButton } from '@curlytail/pegboard/docks'
import { TourCard } from '@curlytail/pegboard/tour'
import { paletteGroups } from './commands/paletteGroups'
import { shortcutSheet, editorShortcuts } from './commands/editorShortcuts'
import PluginSlot from './plugins/PluginSlot.vue'
import { nodeSelector } from './canvas/pickedNode'
import EditorCanvas from './canvas/EditorCanvas.vue'
import FetchPanel from './fetch/FetchPanel.vue'
import IconsTab from './icons/IconsTab.vue'
import JsonPanel from './json/JsonPanel.vue'
import ExportModal from './library/ExportModal.vue'
import ImportModal from './library/ImportModal.vue'
import NewWidgetModal from './library/NewWidgetModal.vue'
import MatchModal from './match/MatchModal.vue'
import PropsPanel from './props/PropsPanel.vue'
import IdentityBar from './shell/IdentityBar.vue'
import PreviewBar from './shell/PreviewBar.vue'
import ToolBar from './shell/ToolBar.vue'
import TryHint from './shell/TryHint.vue'
import ViewportBar from './shell/ViewportBar.vue'
import { createEditor, provideEditor } from './state/createEditor'
import ThemeTab from './theme/ThemeTab.vue'
import VariantHint from './variants/VariantHint.vue'
import { useEditorTour } from './tour/useEditorTour'
import type { EditorEmit, EditorPanel, EditorProps } from './types'
import './editorIcons'

defineOptions({ name: 'CurlytailEditor' })

const props = withDefaults(defineProps<EditorProps>(), {
  samples: () => [],
  plugins: () => [],
  tour: true,
  kept: () => ({}),
})
defineSlots<{
  leading?(props: { compact: boolean }): unknown
  actions?(props: { compact: boolean }): unknown
}>()
const emit = defineEmits<EditorEmit>()

const PANELS: EditorPanel[] = [
  // Beside what's picked, opened as it's picked, where the eye already is.
  {
    id: 'props',
    label: 'Props',
    icon: 'i-lucide-sliders-horizontal',
    side: 'end',
    fit: true,
    float: true,
    width: '17rem',
    button: false,
    component: markRaw(PropsPanel),
  },
  { id: 'theme', label: 'Theme', icon: 'i-lucide-palette', side: 'end', group: 'look', key: 't', component: markRaw(ThemeTab) },
  { id: 'icons', label: 'Icons', icon: 'i-lucide-shapes', side: 'end', group: 'look', key: 'g', component: markRaw(IconsTab) },
  { id: 'data', label: 'Data', icon: 'i-lucide-cloud-download', side: 'end', group: 'look', key: 'u', full: true, component: markRaw(FetchPanel) },
  { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', key: 'j', open: true, full: true, component: markRaw(JsonPanel) },
]

const editor = createEditor(props, { emit, panels: PANELS })
provideEditor(editor)
watch(
  () => props.selectedId,
  (id) => id !== undefined && id !== editor.selectedId && editor.select(id),
)

watch(
  () => editor.node,
  (id) => id && editor.pointer === 'select' && editor.docks.panelList.value.some((panel) => panel.id === 'props') && editor.showPanel('props'),
)

useShortcuts(() => editorShortcuts(editor))
const commands = computed(() => paletteGroups(editor))
const shortcuts = computed(() => shortcutSheet(editor))
editor.tour = useEditorTour(editor, { autoStart: props.tour })

const root = useTemplateRef<HTMLElement>('root')
useFitLevel({ levels: 9, root: () => root.value, selector: '[data-top-bar]', level: toRef(editor, 'compact') })
useFitLevel({ levels: 2, root: () => root.value, selector: '[data-bottom-bar]', level: toRef(editor, 'bottomCompact') })

const docks = editor.docks
// The bottom bar centred on the canvas the panels leave, as the frames are, a gutter from the window's edge where none is.
const GUTTER = 12
const bottomRoom = computed(() => ({
  insetInlineStart: `${editor.coveredSides.start || GUTTER}px`,
  insetInlineEnd: `${editor.coveredSides.end || GUTTER}px`,
}))

const drawn = (selector: string) => editor.canvas?.querySelector(`[data-frame-focused] ${selector}`) ?? undefined
const pickedElement = () => (editor.node ? drawn(nodeSelector(editor.node)) : undefined) ?? drawn('[data-widget]')
</script>

<template>
  <div ref="root" class="curlytail-editor">
    <div class="curlytail-editor-canvas-room">
      <EditorCanvas />
      <TryHint />
      <VariantHint v-if="editor.pointer !== 'try'" />
    </div>
    <DockLayout :docks="docks" />
    <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="pickedElement" :bottom="52">
      <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
        <template #actions><DockPlaceButton :id="panel.id" :docks="docks" /></template>
        <div class="curlytail-editor-panel"><component :is="panel.component" /></div>
      </DockGroup>
    </DockFloating>
    <div class="curlytail-editor-top" :class="{ 'curlytail-editor-top-packed': editor.compact >= 6 }">
      <IdentityBar><slot name="leading" :compact="editor.compact >= 5" /></IdentityBar>
      <div class="curlytail-editor-top-middle">
        <ViewportBar />
      </div>
      <ToolBar><slot name="actions" :compact="editor.compact >= 5" /></ToolBar>
    </div>
    <div class="curlytail-editor-bottom" :style="bottomRoom">
      <PluginSlot part="bottom" />
      <PreviewBar />
    </div>
    <PluginSlot part="overlays" />
    <CommandPalette v-model:open="editor.open.palette" :groups="commands" placeholder="Jump to a widget or an element, or run a command…" />
    <ShortcutsSheet v-model:open="editor.open.shortcuts" :groups="shortcuts" />
    <NewWidgetModal v-model:open="editor.open.newWidget" :widgets="editor.widgets" :samples="editor.samples" @create="editor.addWidget" />
    <ImportModal v-model:open="editor.open.import" :kit="editor.kit" :widgets="editor.widgets" @import="editor.importWidgets" />
    <ExportModal v-model:open="editor.open.export" :widgets="editor.widgets" :selected="editor.selected" />
    <MatchModal v-model:open="editor.open.match" />
    <TourCard v-if="editor.tour" :tour="editor.tour" finish-label="Start editing" />
  </div>
</template>

<style scoped>
.curlytail-editor {
  position: relative;
  height: var(--editor-app-height);
  overflow: hidden;
  background-color: var(--editor-stage);
}

/* The whole window, under the panels and the bars: the canvas pans everywhere, its dots the only ones. */
.curlytail-editor-canvas-room {
  position: absolute;
  inset: 0;
  display: flex;
}

.curlytail-editor-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}

.curlytail-editor-top {
  position: absolute;
  inset: 0.75rem 0.75rem auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.5rem;
  align-items: start;
  pointer-events: none;
}

.curlytail-editor-top > * {
  min-width: 0;
  pointer-events: auto;
}

/* Short of room, the middle stops being centred: what's left goes to the toolbar, and a bar it squeezes folds more. */
.curlytail-editor-top-packed {
  grid-template-columns: auto auto minmax(0, 1fr);
}

.curlytail-editor-top > :last-child {
  justify-self: end;
}

.curlytail-editor-top > :first-child {
  justify-self: start;
}

.curlytail-editor-top-middle {
  display: flex;
  gap: 0.5rem;
  align-items: start;
}

.curlytail-editor-bottom {
  position: absolute;
  bottom: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: center;
  pointer-events: none;
}

.curlytail-editor-bottom > * {
  pointer-events: auto;
}
</style>
