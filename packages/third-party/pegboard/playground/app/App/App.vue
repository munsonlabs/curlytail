<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import {
  BaseApp,
  BaseButton,
  BaseDropdownMenu,
  BaseKbd,
  BaseTooltip,
  CommandPalette,
  EditorPill,
  ThemeButton,
  useFitLevel,
  useShortcuts,
  useStored,
  useThemeMenu,
  useZoom,
  type BaseDirection,
  type BaseMenuItem,
  type PaletteGroup,
} from '@munsonlabs/pegboard'
import { DockDropZones, DockGroup, DockSheet, DockSide, useDocks, type DockPanel } from '@munsonlabs/pegboard/docks'
import { createReusableTemplate } from '@vueuse/core'
import { CATALOGUE } from '../../lib/catalogue'
import { GUIDES } from '../../lib/guides'
import { useLiveProps } from '../../lib/liveProps'
import { hrefTo, usePlaygroundRoute } from '../../lib/route'
import DemoStage from '../DemoStage/DemoStage.vue'
import FrontPage from '../FrontPage/FrontPage.vue'
import GuidePage from '../GuidePage/GuidePage.vue'
import Inspector from '../Inspector/Inspector.vue'
import PartsList from '../PartsList/PartsList.vue'
import PlaygroundMark from './PlaygroundMark.vue'

const { entry, guide, go, propsMode } = usePlaygroundRoute()
const pageName = computed(() => entry.value?.name ?? guide.value?.name)
const live = useLiveProps(() => entry.value?.controls)

const PARTS: DockPanel = { id: 'parts', label: 'Parts', icon: 'i-lucide-layout-grid', side: 'start', width: '16rem', open: true }
// Its own tabs are its head.
const INSPECTOR: DockPanel = { id: 'inspector', label: 'Docs', icon: 'i-lucide-book-open', side: 'end', width: '28rem', open: true, head: false }
const docks = useDocks({
  storageKey: 'pegboard-playground:docks',
  // A tablet's width has room for one side beside the demo, not both.
  canvasMin: 360,
  panels: () => (entry.value ? [PARTS, INSPECTOR] : [PARTS]),
})
watch(entry, () => docks.sheet.value && docks.closeSheet())
// Beside a side's panels, a gap from them; with none, the bars' own gap from the window's edge.
const edge = (taken: string) => (parseFloat(taken) ? `calc(${taken} + 1.5rem)` : '0.75rem')
const inset = computed(() => ({ insetInlineStart: edge(docks.inset.value.start), insetInlineEnd: edge(docks.inset.value.end) }))

// A demo that listens for keys itself (its own ⌘K, its own zoom) has them while it's open.
const demoHasKeys = () => !!entry.value?.ownsKeys
const view = useZoom()
const zooms = computed(() => !!entry.value && !entry.value.full)
useShortcuts(() => view.shortcuts.map((shortcut) => ({ ...shortcut, when: () => zooms.value && !demoHasKeys() })))

const finding = ref(false)
useShortcuts([{ keys: ['meta', 'k'], run: () => (finding.value = !finding.value), whileTyping: true, when: () => !demoHasKeys() }])
const paletteGroups = computed<PaletteGroup[]>(() => [
  { id: 'pages', label: 'Pages', items: [{ label: 'Overview', icon: 'i-lucide-layout-grid', onSelect: () => go() }] },
  { id: 'guides', label: 'Guides', items: GUIDES.map((each) => ({ label: each.name, icon: each.icon, onSelect: () => go(each.id) })) },
  ...CATALOGUE.map((group) => ({
    id: group.label,
    label: group.label,
    items: group.items.map((item) => ({ label: item.name, suffix: item.from, icon: group.icon, onSelect: () => go(item.id) })),
  })),
])

// The bars fold to fit a narrow window. Along the top: 1, Find a part to its icon; 2, no "Pegboard" beside a part's
// name; 3, the theme in ⋯. Along the bottom: 1, zoom in and out only in the zoom's menu; 2, the panels' buttons one menu.
const page = useTemplateRef('page')
const top = useFitLevel({ levels: 3, root: () => page.value, selector: '[data-top-bar]' }).level
const bottom = useFitLevel({ levels: 2, root: () => page.value, selector: '[data-bottom-bar]' }).level
const theme = useThemeMenu()
// Remembered, as the theme is: the whole page, the docks and every demo, right to left.
const direction = useStored<BaseDirection>('pegboard-playground:direction', 'ltr')
const rightToLeft = computed(() => direction.value === 'rtl')
const toggleDirection = () => (direction.value = rightToLeft.value ? 'ltr' : 'rtl')
const directionItem = computed<BaseMenuItem>(() => ({
  label: 'Right to left',
  icon: 'i-lucide-pilcrow-left',
  type: 'checkbox',
  checked: rightToLeft.value,
  onSelect: toggleDirection,
}))
const moreItems = computed<BaseMenuItem[][]>(() => [
  ...(top.value >= 3 ? [[theme.item.value, directionItem.value]] : []),
  [{ label: 'Put the panels back', icon: 'i-lucide-layout-panel-left', onSelect: docks.resetDocks }],
])
const panelItems = computed<BaseMenuItem[][]>(() => [
  docks.panelList.value.map((panel) => ({
    label: panel.label,
    icon: panel.icon,
    type: 'checkbox',
    checked: docks.shown(panel.id),
    // The menu stays open, to show or hide another.
    onSelect: (event: Event) => {
      event.preventDefault()
      docks.togglePanel(panel.id)
    },
  })),
])
const jumpTo = computed<BaseMenuItem[][]>(() => [
  GUIDES.map((each) => ({ label: each.name, icon: each.icon, onSelect: () => go(each.id) })),
  ...CATALOGUE.map((group) => group.items.map((item) => ({ label: item.name, icon: group.icon, onSelect: () => go(item.id) }))),
])
const [DefinePanel, ReusePanel] = createReusableTemplate<{ panel: DockPanel }>()
</script>

<template>
  <BaseApp :dir="direction">
    <!-- What each panel shows, drawn in the docks or, on a phone, in the sheet. -->
    <DefinePanel v-slot="{ panel }">
      <div v-if="panel.id === 'parts'" class="playground-panel"><PartsList :current="entry?.id ?? guide?.id" /></div>
      <Inspector v-else-if="panel.id === 'inspector' && entry" v-model:props-mode="propsMode" :entry="entry" :live="live" />
    </DefinePanel>

    <div ref="page" class="playground">
      <EditorPill data-top-bar class="playground-bar playground-bar--start">
        <a :href="hrefTo()" class="playground-home" aria-label="Pegboard: every part">
          <PlaygroundMark class="playground-mark" />
          <span v-if="!pageName || top < 2" class="playground-name">Pegboard</span>
        </a>
        <template v-if="pageName">
          <span v-if="top < 2" class="playground-slash" aria-hidden="true">/</span>
          <!-- On a phone, the page's name opens the Parts sheet, the same list; elsewhere, a menu of it. -->
          <BaseButton
            v-if="docks.sheet.value"
            color="neutral"
            variant="ghost"
            trailing-icon="i-lucide-chevrons-up-down"
            :label="pageName"
            class="playground-current"
            @click="docks.showPanel('parts')"
          />
          <BaseDropdownMenu v-else :items="jumpTo" :content="{ align: 'start', collisionPadding: 12 }" :ui="{ content: 'playground-jump' }">
            <BaseButton color="neutral" variant="ghost" trailing-icon="i-lucide-chevrons-up-down" :label="pageName" class="playground-current" />
          </BaseDropdownMenu>
        </template>
      </EditorPill>

      <EditorPill data-top-bar class="playground-bar playground-bar--end">
        <BaseTooltip v-if="top >= 1" text="Find a part" :kbds="['meta', 'k']">
          <BaseButton icon="i-lucide-search" color="neutral" variant="ghost" aria-label="Find a part" @click="finding = true" />
        </BaseTooltip>
        <BaseButton v-else icon="i-lucide-search" color="neutral" variant="ghost" label="Find a part" class="playground-find" @click="finding = true">
          <template #trailing><BaseKbd value="meta" size="sm" /><BaseKbd value="k" size="sm" /></template>
        </BaseButton>
        <template v-if="top < 3">
          <ThemeButton />
          <BaseTooltip text="Right to left">
            <BaseButton
              :icon="rightToLeft ? 'i-lucide-pilcrow-left' : 'i-lucide-pilcrow-right'"
              color="neutral"
              :variant="rightToLeft ? 'soft' : 'ghost'"
              aria-label="Right to left"
              :aria-pressed="rightToLeft"
              @click="toggleDirection"
            />
          </BaseTooltip>
        </template>
        <BaseDropdownMenu :items="moreItems">
          <BaseButton icon="i-lucide-ellipsis" color="neutral" variant="ghost" aria-label="More" />
        </BaseDropdownMenu>
      </EditorPill>

      <main v-if="entry" class="playground-stage" :style="inset">
        <DemoStage :entry="entry" :scale="view.scale.value" :live="live" :props-mode="propsMode" />
      </main>
      <main v-else-if="guide" :key="guide.id" class="playground-front" :style="inset">
        <GuidePage :guide="guide" />
      </main>
      <main v-else class="playground-front" :style="inset">
        <FrontPage />
      </main>

      <DockSide v-for="side in ['start', 'end']" :key="side" :docks="docks" :side="side" class="playground-side" :class="`playground-side--${side}`">
        <template #group="{ group }">
          <DockGroup :docks="docks" :group="group">
            <template #default="{ panel }"><ReusePanel :panel="panel" /></template>
          </DockGroup>
        </template>
      </DockSide>
      <DockDropZones :docks="docks" />
      <DockSheet :docks="docks">
        <template #default="{ panel }"><ReusePanel :panel="panel" /></template>
      </DockSheet>

      <!-- On the front page it only brings the parts back, so it shows only once they're closed, or on a phone. -->
      <EditorPill v-if="entry || docks.sheet.value || !docks.shown('parts')" data-bottom-bar class="playground-bar playground-bar--bottom">
        <BaseDropdownMenu v-if="bottom >= 2" :items="panelItems" :content="{ side: 'top' }">
          <BaseButton icon="i-lucide-panels-top-left" color="neutral" variant="ghost" label="Panels" />
        </BaseDropdownMenu>
        <BaseTooltip v-for="panel in bottom >= 2 ? [] : docks.panelList.value" :key="panel.id" :text="panel.label">
          <BaseButton
            :icon="panel.icon"
            color="neutral"
            :variant="docks.shown(panel.id) ? 'soft' : 'ghost'"
            :aria-label="panel.label"
            :aria-pressed="docks.shown(panel.id)"
            @click="docks.togglePanel(panel.id)"
          />
        </BaseTooltip>
        <template v-if="zooms">
          <span class="playground-divider" />
          <BaseButton v-if="bottom < 1" icon="i-lucide-zoom-out" color="neutral" variant="ghost" aria-label="Zoom out" @click="view.zoomOut" />
          <BaseDropdownMenu :items="view.menu.value">
            <BaseButton color="neutral" variant="ghost" :label="`${Math.round(view.scale.value * 100)}%`" class="playground-zoom" />
          </BaseDropdownMenu>
          <BaseButton v-if="bottom < 1" icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" @click="view.zoomIn" />
        </template>
      </EditorPill>

      <CommandPalette v-model:open="finding" :groups="paletteGroups" placeholder="Find a part" />
    </div>
  </BaseApp>
</template>

<style scoped src="./styles/App.css"></style>
