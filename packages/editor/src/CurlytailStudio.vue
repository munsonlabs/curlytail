<script setup lang="ts">
import { computed, markRaw, toRef, useTemplateRef, watch } from 'vue'
import type { Definition, IconSet, Kit, TokenValues } from '@curlytail/core'
import { BaseIcon, CommandPalette, returnTo, ShortcutsSheet, spawnFrom, useFitLevel, useShortcuts } from '@curlytail/pegboard'
import { DockDropZones, DockFloating, DockGroup, DockPlaceButton, DockSheet, DockSide, SIDES } from '@curlytail/pegboard/docks'
import { TourCard } from '@curlytail/pegboard/tour'
import { paletteGroups } from './commands/paletteGroups'
import { shortcutSheet, studioShortcuts } from './commands/studioShortcuts'
import PluginSlot from './plugins/PluginSlot.vue'
import { nodeSelector } from './canvas/pickedNode'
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

const studio = createStudio(props, { emit, panels: PANELS })
provideStudio(studio)
watch(
  () => props.selectedId,
  (id) => id !== undefined && id !== studio.selectedId && studio.select(id),
)

watch(
  () => studio.node,
  (id) => id && studio.pointer === 'select' && studio.docks.panelList.value.some((panel) => panel.id === 'props') && studio.showPanel('props'),
)

useShortcuts(() => studioShortcuts(studio))
const commands = computed(() => paletteGroups(studio))
const shortcuts = computed(() => shortcutSheet(studio))
studio.tour = useStudioTour(studio, { autoStart: props.tour })

const root = useTemplateRef<HTMLElement>('root')
useFitLevel({ levels: 10, root: () => root.value, selector: '[data-top-bar]', level: toRef(studio, 'compact') })
useFitLevel({ levels: 2, root: () => root.value, selector: '[data-bottom-bar]', level: toRef(studio, 'bottomCompact') })

const docks = studio.docks

// A side opening grows out of the button of the panel opened last on it, and shrinks back into it as it closes.
const buttonOf = (side: (typeof SIDES)[number]) => document.querySelector(`[data-panel-button="${docks.lastToggled[side]}"]`)?.getBoundingClientRect()

const drawn = (selector: string) => studio.canvas?.querySelector(`[data-frame-focused] ${selector}`) ?? undefined
const pickedElement = () => (studio.node ? drawn(nodeSelector(studio.node)) : undefined) ?? drawn('[data-widget]')
</script>

<template>
  <div ref="root" class="studio">
    <div class="studio-canvas-room">
      <StudioCanvas />
      <TryHint />
      <VariantHint v-if="studio.pointer !== 'try'" />
    </div>
    <Transition
      v-for="side in SIDES"
      :key="side"
      :css="false"
      @enter="(element, done) => spawnFrom(element, buttonOf(side), done)"
      @leave="(element, done) => returnTo(element, buttonOf(side), done)"
    >
      <DockSide v-if="docks.openOn(side)" :docks="docks" :side="side" class="studio-dock" :class="`studio-dock-${side}`">
        <template #group="{ group }">
          <DockGroup v-slot="{ panel }" :docks="docks" :group="group">
            <div class="studio-panel"><component :is="panel.component" /></div>
          </DockGroup>
        </template>
      </DockSide>
    </Transition>
    <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="pickedElement" :bottom="52">
      <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
        <template #actions><DockPlaceButton :id="panel.id" :docks="docks" /></template>
        <div class="studio-panel"><component :is="panel.component" /></div>
      </DockGroup>
    </DockFloating>
    <DockSheet v-slot="{ panel }" :docks="docks">
      <div class="studio-panel"><component :is="panel.component" /></div>
    </DockSheet>
    <DockDropZones :docks="docks">
      <template #ghost="{ panel }">
        <span class="studio-drag-label"
          ><BaseIcon v-if="panel?.icon" :name="panel.icon" class="studio-drag-icon" />{{ panel?.label ?? panel?.id }}</span
        >
      </template>
    </DockDropZones>
    <div class="studio-top" :class="{ 'studio-top-packed': studio.compact >= 7 }">
      <IdentityBar><slot name="leading" :compact="studio.compact >= 6" /></IdentityBar>
      <div class="studio-top-middle">
        <ViewportBar />
        <PluginSlot part="top" />
      </div>
      <ToolBar><slot name="actions" :compact="studio.compact >= 6" /></ToolBar>
    </div>
    <div class="studio-bottom">
      <PreviewBar />
    </div>
    <PluginSlot part="overlays" />
    <CommandPalette v-model:open="studio.open.palette" :groups="commands" placeholder="Jump to a widget or an element, or run a command…" />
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
  background-color: var(--editor-stage);
}

/* The whole window, under the panels and the bars: the canvas pans everywhere, its dots the only ones. */
.studio-canvas-room {
  position: absolute;
  inset: 0;
  display: flex;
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

.studio-drag-label {
  display: flex;
  gap: 0.375rem;
  align-items: center;
}

.studio-drag-icon {
  width: 0.875rem;
  height: 0.875rem;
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
  inset-inline: 0;
  bottom: 0.75rem;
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
