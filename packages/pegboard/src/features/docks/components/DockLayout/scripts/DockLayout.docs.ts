import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'The docks laid out over an editor, all at once: each side’s `DockSide` under the top bar, its groups `DockGroup`s, growing out of the button that opened it and shrinking back into it (`spawnFrom`, `returnTo`); on a phone the `DockSheet`; and the `DockDropZones`, a dragged panel’s icon and label following the pointer. Its `#panel` slot draws a panel wherever it is, its `component` without one.',
  props: {
    docks: "`useDocks()`'s answer.",
    ui: 'Classes for its parts: `side` each side’s dock, `panel` round each panel, scrolling what doesn’t fit, `ghost` what follows the pointer while a panel’s dragged.',
  },
  slots: {
    panel: 'A panel, given `{ panel }`, in its group or the sheet: its `component` unless this says otherwise.',
  },
  cssVariables: {
    '--dock-layout-top': 'How far down the sides start, clear of the top bar: 3.75rem.',
    '--dock-layout-edge': 'How far the sides stay from the page’s edges and its foot: 0.75rem.',
  },
  howItWorks: [
    'A side grows out of the button whose `data-panel-button` names the panel opened last on it (`docks.lastToggled`), and back into it as it closes; with no such button it fades. A button opening several, a menu of them, names each, space-separated. For a reader who’d rather nothing moved, it fades where it is.',
    'Each side is placed against the element it’s in: give that `position: relative` (an editor’s root, the whole window). A floating panel (`DockFloating`) is drawn beside it, as it follows what it’s anchored to.',
  ],
  usage: `<script setup lang="ts">
import { DockLayout, useDocks } from '@curlytail/pegboard/docks'
import { BaseButton } from '@curlytail/pegboard'

const docks = useDocks({
  storageKey: 'my-editor',
  panels: [
    { id: 'layers', label: 'Layers', icon: 'i-lucide-panel-left', side: 'start', open: true },
    { id: 'theme', label: 'Theme', icon: 'i-lucide-panel-right', side: 'end' },
  ],
})
</script>

<template>
  <div style="position: relative; height: 100dvh">
    <DockLayout :docks="docks">
      <template #panel="{ panel }"><p>{{ panel.label }}</p></template>
    </DockLayout>
    <BaseButton
      v-for="panel in docks.panelList.value"
      :key="panel.id"
      :icon="panel.icon"
      :aria-label="panel.label"
      :data-panel-button="panel.id"
      @click="docks.togglePanel(panel.id)"
    />
  </div>
</template>`,
}
