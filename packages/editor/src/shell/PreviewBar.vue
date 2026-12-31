<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorPill, ToolToggle } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import ActionsPopover from '../canvas/ActionsPopover.vue'
import ContextPopover from '../canvas/ContextPopover.vue'
import { POINTERS } from '../canvas/options'
import { useEditorState } from '../state/createEditor'
import type { EditorPanel } from '../types'
import { describeMatch } from '../match/describeMatch'
import FramesPopover from './FramesPopover.vue'
import SamplePopover from './SamplePopover.vue'
import PluginSlot from '../plugins/PluginSlot.vue'
import VariantsPopover from '../variants/VariantsPopover.vue'
import ComponentProps from '../component/ComponentProps.vue'
import UsedByPopover from '../component/UsedByPopover.vue'

const editor = useEditorState()
const pointer = computed({ get: () => editor.pointer, set: (value: string) => (editor.pointer = value as typeof editor.pointer) })
const tools = POINTERS.map(({ label, value, icon, tip, key }) => ({
  label,
  value,
  icon,
  hint: tip,
  key,
  attrs: value === 'select' ? { 'data-tour': 'pointer' } : undefined,
}))
const panels = computed(() => (editor.docks.panelList.value as EditorPanel[]).filter((panel) => panel.button !== false))
// Those used all the time have buttons of their own, till the bar's short of room; the rest are in the Panels menu.
const barFolded = computed(() => editor.bottomCompact >= 1)
const zoomFolded = computed(() => editor.bottomCompact >= 2)
const barPanels = computed(() => (barFolded.value ? [] : panels.value.filter((panel) => panel.bar)))
const menuPanels = computed(() => panels.value.filter((panel) => !barPanels.value.includes(panel)))
const zoomLabel = computed(() => `${Math.round(editor.scale * 100)}%`)
// The dock group each panel's in now (it's tabs), wherever someone's moved it: none while it floats.
function dockGroupOf(id: string) {
  for (const side of ['start', 'end'] as const) {
    const at = editor.docks.docks.value[side].findIndex((ids) => ids.includes(id))
    if (at >= 0) return `${side}:${at}`
  }
}
// Panels sharing a dock group take turns there, so they're one choice, between lines; the rest are each ticked.
const panelSections = computed(() => {
  const groupOf = new Map(menuPanels.value.map((panel) => [panel.id, dockGroupOf(panel.id)]))
  const shared = (group: string | undefined) => !!group && menuPanels.value.filter((panel) => groupOf.get(panel.id) === group).length > 1
  const sections: { choice: boolean; panels: EditorPanel[] }[] = []
  for (const panel of menuPanels.value) {
    const group = groupOf.get(panel.id)
    const choice = shared(group)
    const joins = choice
      ? sections.find((section) => section.choice && groupOf.get(section.panels[0]!.id) === group)
      : sections.at(-1)?.choice === false && sections.at(-1)
    if (joins) joins.panels.push(panel)
    else sections.push({ choice, panels: [panel] })
  }
  return sections
})
const panelItem = (panel: EditorPanel, choice: boolean): BaseMenuItem => ({
  label: panel.label,
  icon: panel.icon,
  type: choice ? 'radio' : 'checkbox',
  checked: editor.shown(panel.id),
  kbds: panel.key ? [panel.key] : undefined,
  onSelect: (event: Event) => {
    event.preventDefault()
    editor.togglePanel(panel.id)
  },
})
const panelItems = computed((): BaseMenuItem[][] => [
  ...panelSections.value.map(({ choice, panels }) => panels.map((panel) => panelItem(panel, choice))),
  ...(zoomFolded.value ? [[{ label: `Zoom: ${zoomLabel.value}`, icon: 'i-lucide-zoom-in', children: editor.zoomMenu }]] : []),
])
const anyShown = computed(() => menuPanels.value.some((panel) => editor.shown(panel.id)))
</script>

<template>
  <EditorPill class="preview-bar" data-bottom-bar data-tour="preview" role="toolbar" aria-label="Canvas">
    <PluginSlot part="bottomBar" />
    <ToolToggle v-model="pointer" :items="tools" />
    <ActionsPopover v-if="!editor.simple" />
    <BaseSeparator orientation="vertical" />
    <FramesPopover />
    <template v-if="!editor.simple">
      <template v-if="editor.selected?.kind === 'component'">
        <ComponentProps />
        <UsedByPopover />
      </template>
      <BaseTooltip v-else-if="editor.selected" :text="`When it draws: ${describeMatch(editor.selected?.match)}`">
        <BaseButton
          class="preview-bar-match"
          data-tour="match"
          icon="i-lucide-filter"
          color="neutral"
          variant="ghost"
          aria-label="When it draws"
          @click="editor.open.match = true"
        />
      </BaseTooltip>
    </template>
    <SamplePopover />
    <ContextPopover v-if="editor.readerContext" :context="editor.context" :kit="editor.kit" />
    <VariantsPopover v-if="editor.selected && !editor.simple" />
    <BaseSeparator orientation="vertical" />
    <BaseTooltip v-for="panel in barPanels" :key="panel.id" :text="panel.label" :kbds="panel.key ? [panel.key] : undefined">
      <BaseButton
        :data-panel-button="panel.id"
        :icon="panel.icon"
        color="neutral"
        :variant="editor.shown(panel.id) ? 'soft' : 'ghost'"
        :aria-label="panel.label"
        :aria-pressed="editor.shown(panel.id)"
        @click="editor.togglePanel(panel.id)"
      />
    </BaseTooltip>
    <BaseDropdownMenu v-if="menuPanels.length" :items="panelItems" :content="{ side: 'top', sideOffset: 10 }">
      <BaseTooltip text="Panels">
        <BaseButton
          class="preview-bar-panels"
          data-tour="panels"
          :data-panel-button="menuPanels.map((panel) => panel.id).join(' ')"
          icon="i-lucide-panels-top-left"
          trailing-icon="i-lucide-chevron-up"
          color="neutral"
          :variant="anyShown ? 'soft' : 'ghost'"
          aria-label="Panels"
        />
      </BaseTooltip>
    </BaseDropdownMenu>
    <template v-if="!zoomFolded">
      <BaseSeparator orientation="vertical" />
      <BaseDropdownMenu :items="editor.zoomMenu" :content="{ side: 'top', align: 'end', sideOffset: 10 }">
        <BaseTooltip text="Zoom">
          <BaseButton class="preview-bar-zoom" :label="zoomLabel" color="neutral" variant="ghost" aria-label="Zoom" />
        </BaseTooltip>
      </BaseDropdownMenu>
    </template>
  </EditorPill>
</template>
