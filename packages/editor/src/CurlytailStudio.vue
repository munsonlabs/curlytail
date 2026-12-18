<script setup lang="ts">
import { computed, markRaw, toRef, useTemplateRef, watch } from 'vue'
import type { Definition, IconSet, Kit, TokenValues } from '@curlytail/core'
import { CommandPalette, ShortcutsSheet, useFitLevel, useShortcuts } from '@curlytail/pegboard'
import { DockDropZones, DockFloating, DockGroup, DockPlaceButton, DockSheet, DockSide, SIDES } from '@curlytail/pegboard/docks'
import { TourCard } from '@curlytail/pegboard/tour'
import { paletteGroups } from './commands/paletteGroups'
import { shortcutSheet, studioShortcuts } from './commands/studioShortcuts'
import PluginSlot from './plugins/PluginSlot.vue'
import StudioCanvas from './canvas/StudioCanvas.vue'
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
import { createStudio, provideStudio } from './state/createStudio'
import ThemeTab from './theme/ThemeTab.vue'
import VariantHint from './variants/VariantHint.vue'
import VariantsPanel from './variants/VariantsPanel.vue'
import { useStudioTour } from './tour/useStudioTour'
import type { StudioPanel, StudioPlugin } from './types'
import './editorIcons'

defineOptions({ name: 'CurlytailStudio' })

const props = withDefaults(
  defineProps<{
    kit: Kit
    widgets: readonly Definition[]
    samples?: readonly unknown[]
    selectedId?: string
    selectedNode?: string
    context?: Record<string, unknown>
    plugins?: readonly StudioPlugin[]
    tour?: boolean
    vars?: TokenValues
    icons?: IconSet
    kept?: Record<string, string>
  }>(),
  {
    samples: () => [],
    selectedId: undefined,
    selectedNode: undefined,
    context: undefined,
    plugins: () => [],
    tour: true,
    vars: undefined,
    icons: undefined,
    kept: () => ({}),
  },
)
defineSlots<{
  leading?(props: { compact: boolean }): unknown
  actions?(props: { compact: boolean }): unknown
}>()
const emit = defineEmits<{
  'update:widgets': [widgets: readonly Definition[]]
  'update:selectedId': [id: string | undefined]
  'update:samples': [samples: readonly unknown[]]
  'update:vars': [vars: TokenValues]
  'update:icons': [icons: IconSet]
}>()

const PANELS: StudioPanel[] = [
  {
    id: 'props',
    label: 'Props',
    icon: 'i-lucide-sliders-horizontal',
    side: 'end',
    key: 'p',
    open: true,
    fit: true,
    float: false,
    component: markRaw(PropsPanel),
  },
  { id: 'theme', label: 'Theme', icon: 'i-lucide-palette', side: 'end', group: 'look', key: 't', component: markRaw(ThemeTab) },
  { id: 'icons', label: 'Icons', icon: 'i-lucide-shapes', side: 'end', group: 'look', key: 'g', component: markRaw(IconsTab) },
  { id: 'variants', label: 'Variants', icon: 'i-lucide-git-branch', side: 'end', group: 'look', full: true, component: markRaw(VariantsPanel) },
  { id: 'data', label: 'Data', icon: 'i-lucide-cloud-download', side: 'end', group: 'look', key: 'u', full: true, component: markRaw(FetchPanel) },
  { id: 'json', label: 'JSON', icon: 'i-lucide-braces', side: 'end', key: 'j', open: true, full: true, component: markRaw(JsonPanel) },
]

const studio = createStudio(props, { emit, panels: PANELS })
provideStudio(studio)
watch(
  () => props.selectedId,
  (id) => id !== undefined && id !== studio.selectedId && studio.select(id),
)

useShortcuts(() => studioShortcuts(studio))
const commands = computed(() => paletteGroups(studio))
const shortcuts = computed(() => shortcutSheet(studio))
studio.tour = useStudioTour(studio, { autoStart: props.tour })

const root = useTemplateRef<HTMLElement>('root')
useFitLevel({ levels: 9, root: () => root.value, selector: '[data-top-bar]', level: toRef(studio, 'compact') })
useFitLevel({ levels: 2, root: () => root.value, selector: '[data-bottom-bar]', level: toRef(studio, 'bottomCompact') })

const docks = studio.docks
const clearOf = (taken: string) => (parseFloat(taken) ? `calc(${taken} + 0.75rem)` : '0px')
// A panel floating beside what's picked takes room at the end too, so the frames and the bar under them move clear of
// it; with a panel docked there already, the room's too narrow to give, and it floats over them.
const floating = computed(() => (docks.openOn('end') ? undefined : docks.floatingOpen.value.map((panel) => docks.panelWidth(panel))[0]))
const insets = computed(() => ({
  insetInlineStart: clearOf(docks.inset.value.start),
  insetInlineEnd: floating.value ? `calc(${clearOf(docks.inset.value.end)} + ${floating.value} + 1.5rem)` : clearOf(docks.inset.value.end),
}))

const drawn = (selector: string) => studio.canvas?.querySelector(`[data-frame-focused] ${selector}`) ?? undefined
const pickedElement = () => (studio.node ? drawn(`[data-node-id=${JSON.stringify(studio.node)}]`) : undefined) ?? drawn('[data-widget]')
</script>

<template>
  <div ref="root" class="studio editor-stage">
    <div class="studio-canvas-room" :style="insets">
      <StudioCanvas />
      <TryHint />
      <VariantHint v-if="studio.pointer !== 'try'" />
    </div>
    <DockSide v-for="side in SIDES" :key="side" :docks="docks" :side="side" class="studio-dock" :class="`studio-dock-${side}`">
      <template #group="{ group }">
        <DockGroup v-slot="{ panel }" :docks="docks" :group="group">
          <div class="studio-panel"><component :is="panel.component" /></div>
        </DockGroup>
      </template>
    </DockSide>
    <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="pickedElement" :bottom="52">
      <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
        <template #actions><DockPlaceButton :id="panel.id" :docks="docks" /></template>
        <div class="studio-panel"><component :is="panel.component" /></div>
      </DockGroup>
    </DockFloating>
    <DockSheet v-slot="{ panel }" :docks="docks">
      <div class="studio-panel"><component :is="panel.component" /></div>
    </DockSheet>
    <DockDropZones :docks="docks" />
    <div class="studio-top" :class="{ 'studio-top-packed': studio.compact >= 7 }">
      <IdentityBar><slot name="leading" :compact="studio.compact >= 6" /></IdentityBar>
      <div class="studio-top-middle">
        <ViewportBar />
        <PluginSlot part="top" />
      </div>
      <ToolBar><slot name="actions" :compact="studio.compact >= 6" /></ToolBar>
    </div>
    <div class="studio-bottom" :style="insets">
      <PreviewBar />
    </div>
    <PluginSlot part="overlays" />
    <CommandPalette v-model:open="studio.open.palette" :groups="commands" placeholder="Find a widget, or run a command…" />
    <ShortcutsSheet v-model:open="studio.open.shortcuts" :groups="shortcuts" />
    <NewWidgetModal v-model:open="studio.open.newWidget" :widgets="studio.widgets" :samples="studio.samples" @create="studio.addWidget" />
    <ImportModal v-model:open="studio.open.import" :kit="studio.kit" :widgets="studio.widgets" @import="studio.importWidgets" />
    <ExportModal v-model:open="studio.open.export" :widgets="studio.widgets" :selected="studio.selected" />
    <MatchModal v-model:open="studio.open.match" />
    <TourCard v-if="studio.tour" :tour="studio.tour" finish-label="Start editing" />
  </div>
</template>

<style scoped>
.studio {
  position: relative;
  height: 100dvh;
  overflow: hidden;
}

.studio-canvas-room {
  position: absolute;
  inset-block: 0;
  display: flex;
  transition: inset-inline-end 0.3s var(--editor-ease);
}

.studio-dock {
  position: absolute;
  inset-block: 3.75rem 0.75rem;
  max-width: calc(100vw - 1.5rem);
}

.studio-dock-start {
  inset-inline-start: 0.75rem;
}

.studio-dock-end {
  inset-inline-end: 0.75rem;
}

.studio-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}

.studio-top {
  position: absolute;
  inset: 0.75rem 0.75rem auto;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 0.5rem;
  align-items: start;
  pointer-events: none;
}

.studio-top > * {
  min-width: 0;
  pointer-events: auto;
}

/* Short of room, the middle stops being centred: what's left goes to the toolbar, and a bar it squeezes folds more. */
.studio-top-packed {
  grid-template-columns: auto auto minmax(0, 1fr);
}

.studio-top > :last-child {
  justify-self: end;
}

.studio-top > :first-child {
  justify-self: start;
}

.studio-top-middle {
  display: flex;
  gap: 0.5rem;
  align-items: start;
}

.studio-bottom {
  position: absolute;
  bottom: 0.75rem;
  transition: inset-inline-end var(--editor-duration-slow) var(--editor-ease);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: center;
  pointer-events: none;
}

.studio-bottom > * {
  pointer-events: auto;
}
</style>
