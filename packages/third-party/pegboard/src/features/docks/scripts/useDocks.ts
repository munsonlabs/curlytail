import { computed, reactive, ref, toValue, watch } from 'vue'
import { useWindowSize } from '@vueuse/core'
import { NARROW_BELOW } from '../../../composables/useNarrowScreen'
import { useStored as stored } from '../../../composables/useStored'
import { locate, movePanel as moved, reconcileDocks, SIDES, withLineSides } from './layout'
import type { DockGroupView, DockPanel, DockPlace, DockSideName, DocksLayout, DocksOptions, PanelDrag } from '../../../types/docks'
import type { ScriptDocs } from '../../../types/docs'

/** A rem in pixels, as the page's text size makes it: widths are in rem, so they grow with the reader's text. */
export const remPx = (): number => (typeof document === 'undefined' ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)

/**
 * Dockable panels' state. `panels` (an array, or a ref or getter of one) are `{ id, side?, group?, float?, open?,
 * width?, weight? }`: each starts on its `side` in a group of its own (panels naming the same `group` start as its tabs),
 * or floating with `float: true`. `weight` is a group's starting share of its side's height (1 unless it says; a group
 * takes its first panel's), until the gap between two is dragged.
 * A side is never wider than 45% of the window. `canvasMin` (px): when the open sides would leave less than that
 * between them, they float over what's between instead, `inset` saying nothing's taken (`overlaid`), so it doesn't shift
 * or squeeze on a small screen; and opening a panel on one side then closes the other's, as does starting, or the
 * window shrinking, with both open (the side opened last stays; the start, before any is).
 * `sheetBelow` (px): on a screen narrower than that, a phone's, the sides aren't drawn: one panel at a time comes up
 * from the bottom in `DockSheet` (`sheet`, `sheetPanel`), and the layout is left as it was for a wider screen.
 */
export function useDocks({
  panels: list,
  storageKey = 'docks',
  widths = { start: 17, end: 22 },
  canvasMin = 0,
  sheetBelow = NARROW_BELOW,
}: DocksOptions = {}) {
  const panelList = computed(() => toValue(list) ?? [])
  const byId = (id: string | undefined) => panelList.value.find((panel) => panel.id === id)
  const panelsOf = (ids: string[]) => ids.flatMap((id) => byId(id) ?? [])
  /** Which are open, by id: as they were left, remembered, else each panel's own `open`. */
  const wasOpen = stored<Record<string, boolean>>(`${storageKey}:open`, {})
  const panels = reactive<Record<string, boolean>>({})
  watch(panelList, (all) => all.forEach((panel) => (panels[panel.id] ??= wasOpen.value?.[panel.id] ?? panel.open ?? false)), { immediate: true })
  watch(panels, (now) => (wasOpen.value = { ...now }), { deep: true })

  const saved = stored<DocksLayout | null>(`${storageKey}:docks`, null)
  const docks = computed<DocksLayout>({
    get: () => reconcileDocks(saved.value, panelList.value),
    set: (value) => (saved.value = value),
  })

  const groupsOn = (side: DockSideName): DockGroupView[] =>
    docks.value[side].map((ids, index) => ({ index, ids, panels: panelsOf(ids), active: byId(ids.find((id) => panels[id])) }))
  const panelsOn = (side: DockSideName) => panelsOf(docks.value[side].flat())
  const openOn = (side: DockSideName) => panelsOn(side).find((panel) => panels[panel.id])
  // Infinity with no window (a test, the server).
  const { width: windowWidth } = useWindowSize()
  /** Whether the screen's a phone's, so panels come up one at a time in a sheet rather than beside the canvas. */
  const sheet = computed(() => windowWidth.value < sheetBelow)
  const floatingOpen = computed(() => (sheet.value ? [] : panelsOf(docks.value.floating.filter((id) => panels[id]))))
  const isFloating = (id: string) => docks.value.floating.includes(id)
  const sideOf = (id: string) => {
    const at = locate(docks.value, id)
    return at && 'side' in at ? at.side : undefined
  }

  // A side's width is its open panels' own (the widest) until its edge is dragged, then that, remembered.
  // In rem, so a dragged width grows with the reader's text size too.
  const storedWidths = stored<Record<DockSideName, number | null>>(`${storageKey}:side-widths-rem`, { start: null, end: null })
  const sideWidths = computed({
    get: () => storedWidths.value && withLineSides(storedWidths.value),
    set: (value) => (storedWidths.value = value),
  })
  const resizingSide = ref<DockSideName>()
  const naturalWidth = (side: DockSideName) => {
    const rems = panelsOn(side)
      .filter((panel) => panels[panel.id])
      .map((panel) => parseFloat(panel.width ?? `${widths[side]}rem`))
    return rems.length ? Math.max(...rems) : widths[side]
  }
  // Never more than 45% of the window, however wide it was made or its panels ask to be.
  const widest = () => (windowWidth.value * 0.45) / remPx()
  const sideWidth = (side: DockSideName) => `${Math.min(sideWidths.value?.[side] ?? naturalWidth(side), widest())}rem`
  /** A panel's width: its side's, or its own when it floats. */
  const panelWidth = (panel: DockPanel) => (isFloating(panel.id) ? (panel.width ?? `${widths.start}rem`) : sideWidth(sideOf(panel.id) ?? 'start'))
  /** Sets a side's width from pixels dragged, kept between 14rem and the lesser of 40rem and 45% of the window; `null` puts the panels' own back. */
  function resizeSide(side: DockSideName, px: number | null) {
    const rem = remPx()
    const max = Math.min(40, (window.innerWidth * 0.45) / rem)
    const width = px === null ? null : Math.round(Math.min(max, Math.max(14, px / rem)) * 100) / 100
    sideWidths.value = { ...sideWidths.value, [side]: width }
  }
  // How a side's height is shared between its open groups: a weight a group, its first panel's own `weight` (1 unless
  // it says) until a gap between two is dragged, kept by that first panel (the one it's named for), remembered.
  const groupWeights = stored<Record<string, number>>(`${storageKey}:group-weights`, {})
  const groupWeight = (group: DockGroupView) => groupWeights.value?.[group.ids[0]] ?? byId(group.ids[0])?.weight ?? 1
  /** Sets groups' weights, `{ firstPanelId: weight }`; `null` for one puts it back to its own `weight`, or 1. */
  function setGroupWeights(weights: Record<string, number | null>) {
    const next = { ...groupWeights.value }
    for (const [id, weight] of Object.entries(weights)) {
      if (weight == null) delete next[id]
      else next[id] = Math.round(weight * 1000) / 1000
    }
    groupWeights.value = next
  }
  /** How much of each side the open panels take, for what's between them to keep clear of: nothing, when they're `overlaid`. */
  const taken = computed(() => Object.fromEntries(SIDES.map((side) => [side, openOn(side) ? sideWidth(side) : '0rem'])))
  /** Whether the open sides float over what's between them, there being less than `canvasMin` left beside them. */
  const overlaid = computed(() => {
    const px = SIDES.reduce((sum, side) => sum + parseFloat(taken.value[side]) * remPx(), 0)
    return px > 0 && windowWidth.value - px < canvasMin
  })
  const inset = computed(() => (overlaid.value || sheet.value ? { start: '0rem', end: '0rem' } : taken.value))

  // The panel opened or closed last on each side: a dock can grow from that panel's button, and back.
  const lastToggled = reactive<Partial<Record<DockSideName, string>>>({})
  const noteToggled = (id: string) => {
    const side = sideOf(id)
    if (side) lastToggled[side] = id
  }
  // The panel the sheet shows, on a phone: chosen there, so the layout for a wider screen is left as it was.
  const sheetId = ref<string>()
  const sheetPanel = computed(() => (sheet.value ? byId(sheetId.value) : undefined))
  /** Whether a panel's showing: open where it is, or on a phone, the one in the sheet. */
  const shown = (id: string) => (sheet.value ? sheetId.value === id : !!panels[id])
  const closeSheet = () => (sheetId.value = undefined)

  /** Opens a panel, closing the others in its group: they're its tabs. On a phone, it's the one in the sheet. */
  function showPanel(id: string) {
    if (sheet.value) {
      sheetId.value = id
      return
    }
    noteToggled(id)
    const at = locate(docks.value, id)
    if (at && 'side' in at) {
      keptSide = at.side
      for (const other of docks.value[at.side][at.group]) panels[other] = other === id
    } else panels[id] = true
    // With too little room for both sides, the one it's on is the one that stays.
    if (at && 'side' in at && overlaid.value) closeOthersThan(at.side)
  }
  function closeOthersThan(side: DockSideName) {
    for (const other of SIDES.filter((each) => each !== side)) for (const panel of panelsOn(other)) panels[panel.id] = false
  }
  // The side a panel was opened on last, which stays when there's room for one; until then, the first (the start).
  let keptSide = SIDES[0]
  // Both sides open with too little room between them, as a page loads in a small window or the window's made smaller:
  // one closes. Not on a phone, where the sides aren't drawn and the layout's kept for a wider screen.
  watch(
    overlaid,
    (crowded) => {
      if (crowded && !sheet.value && SIDES.every((side) => openOn(side))) closeOthersThan(keptSide)
    },
    { immediate: true },
  )
  function togglePanel(id: string) {
    if (!shown(id)) return showPanel(id)
    if (sheet.value) {
      closeSheet()
      return
    }
    noteToggled(id)
    panels[id] = false
  }
  // What each side had open when it was closed, to open it as it was.
  const lastOpen = reactive<Partial<Record<DockSideName, string[]>>>({})
  /** Opens a side as it was last (or on `fallback`), or closes everything on it. */
  function toggleSide(side: DockSideName, fallback: string) {
    const open = panelsOn(side).filter((panel) => panels[panel.id])
    if (open.length) {
      lastOpen[side] = open.map((panel) => panel.id)
      for (const panel of open) panels[panel.id] = false
    } else for (const id of lastOpen[side]?.filter((each) => sideOf(each) === side) ?? [fallback]) showPanel(id)
  }

  /** Moves a panel (layout's `movePanel`) and opens it where it lands. */
  function movePanel(id: string, to: DockPlace) {
    docks.value = moved(docks.value, id, to)
    showPanel(id)
  }
  const panelDrag = ref<PanelDrag>()
  const resetDocks = () => {
    saved.value = null
    groupWeights.value = {}
  }

  return {
    panelList,
    panels,
    docks,
    groupsOn,
    floatingOpen,
    isFloating,
    sideWidths,
    groupWeight,
    setGroupWeights,
    resizingSide,
    sideWidth,
    panelWidth,
    resizeSide,
    panelsOn,
    openOn,
    inset,
    overlaid,
    sheet,
    sheetPanel,
    shown,
    closeSheet,
    showPanel,
    togglePanel,
    toggleSide,
    lastToggled,
    movePanel,
    panelDrag,
    resetDocks,
  }
}

export const docs: ScriptDocs = {
  useDocks: {
    howItWorks: [
      'The layout is plain data: for each side, a list of groups, each a list of panel ids. Moving a panel is a pure function (`movePanel` in `layout.ts`), saved to localStorage under `storageKey`.',
      '`useDocks` adds what’s open, each side’s width, and how the groups on a side share its height. `DockSide` draws a side’s groups from that, and `DockGroup` one group: its open panel, with the others as tabs.',
      'Pressing a panel’s head starts `startPanelDrag`. After 4px of movement it’s a drag, not a click.',
      'As the drag starts, `dropZones` measures the groups on screen (`data-dock-group`) and makes the targets. Each group’s own box adds a tab. A 28px band above, between and below groups splits the side. A side with nothing open takes the panel whole.',
      'Letting go over a zone calls `movePanel` with where it says. `DockDropZones` only draws the zones and a ghost of the panel while you drag.',
      'A floating panel (`DockFloating`) re-measures what it’s beside every frame and sits next to it, clear of the docks and the window’s edges.',
      'A side is never wider than 45% of the window. With too little room for both sides (`canvasMin`), opening one closes the other. On a phone, `DockSheet` shows one panel at a time instead, and `shown(id)` says which.',
    ],
    tryIt: 'Drag a panel by its head to another side, a tab or a split.',
    usage: `<script setup lang="ts">
import { DockDropZones, DockGroup, DockSide, useDocks } from '@munsonlabs/pegboard/docks'

const docks = useDocks({
  storageKey: 'my-editor',
  panels: [
    { id: 'layers', label: 'Layers', icon: 'i-lucide-panel-left', side: 'start', open: true },
    { id: 'theme', label: 'Theme', icon: 'i-lucide-panel-right', side: 'end', open: true },
  ],
})
</script>

<template>
  <DockSide v-for="side in ['start', 'end']" :key="side" :docks="docks" :side="side">
    <template #group="{ group }">
      <DockGroup :docks="docks" :group="group">
        <template #default="{ panel }">
          <p>{{ panel.label }}</p>
        </template>
      </DockGroup>
    </template>
  </DockSide>
  <DockDropZones :docks="docks" />
</template>`,
  },
}
