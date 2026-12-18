<script setup lang="ts">
import { computed, ref } from 'vue'
import { BaseButton, BaseDropdownMenu, BaseSeparator, BaseTooltip, EditorPill, ToolToggle } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import ActionsPopover from '../canvas/ActionsPopover.vue'
import ContextPopover from '../canvas/ContextPopover.vue'
import { POINTERS } from '../canvas/options'
import { useStudio } from '../state/createStudio'
import type { StudioPanel } from '../types'
import { describeMatch } from '../match/describeMatch'
import MatchModal from '../match/MatchModal.vue'
import FramesPopover from './FramesPopover.vue'
import SamplePopover from './SamplePopover.vue'
import PluginSlot from '../plugins/PluginSlot.vue'
import VariantsPopover from '../variants/VariantsPopover.vue'
import ComponentProps from '../component/ComponentProps.vue'
import UsedByPopover from '../component/UsedByPopover.vue'

const studio = useStudio()
const matching = ref(false)
const pointer = computed({ get: () => studio.pointer, set: (value: string) => (studio.pointer = value as typeof studio.pointer) })
const tools = POINTERS.map(({ label, value, icon, tip, key }) => ({
  label,
  value,
  icon,
  hint: tip,
  key,
  attrs: value === 'select' ? { 'data-tour': 'pointer' } : undefined,
}))
const panels = computed(() => studio.docks.panelList.value.filter((panel: StudioPanel) => panel.button !== false))
const panelsFolded = computed(() => studio.bottomCompact >= 1)
const zoomFolded = computed(() => studio.bottomCompact >= 2)
const zoomLabel = computed(() => `${Math.round(studio.scale * 100)}%`)
const panelItems = computed((): BaseMenuItem[][] => [
  panels.value.map((panel) => ({
    label: panel.label,
    icon: panel.icon,
    type: 'checkbox',
    checked: studio.shown(panel.id),
    kbds: panel.key ? [panel.key] : undefined,
    onSelect: (event: Event) => {
      event.preventDefault()
      studio.togglePanel(panel.id)
    },
  })),
  ...(zoomFolded.value ? [[{ label: `Zoom: ${zoomLabel.value}`, icon: 'i-lucide-zoom-in', children: studio.zoomMenu }]] : []),
])
const anyShown = computed(() => panels.value.some((panel) => studio.shown(panel.id)))
</script>

<template>
  <EditorPill class="preview-bar" data-bottom-bar data-tour="preview" role="toolbar" aria-label="Canvas">
    <PluginSlot part="bottomBar" />
    <ToolToggle v-model="pointer" :items="tools" />
    <ActionsPopover v-if="!studio.simple" />
    <BaseSeparator orientation="vertical" />
    <FramesPopover />
    <template v-if="!studio.simple">
      <template v-if="studio.selected?.kind === 'component'">
        <ComponentProps />
        <UsedByPopover />
      </template>
      <BaseTooltip v-else-if="studio.selected" :text="`When it draws: ${describeMatch(studio.selected?.match)}`">
        <BaseButton
          class="preview-bar-match"
          data-tour="match"
          icon="i-lucide-filter"
          color="neutral"
          variant="ghost"
          aria-label="When it draws"
          @click="matching = true"
        />
      </BaseTooltip>
    </template>
    <MatchModal v-model:open="matching" />
    <SamplePopover />
    <ContextPopover v-if="studio.readerContext" :context="studio.context" :kit="studio.kit" />
    <VariantsPopover v-if="studio.selected && !studio.simple" />
    <BaseSeparator orientation="vertical" />
    <BaseDropdownMenu v-if="panelsFolded" :items="panelItems" :content="{ side: 'top', sideOffset: 10 }">
      <BaseTooltip text="Panels">
        <BaseButton
          class="preview-bar-panels"
          icon="i-lucide-panels-top-left"
          trailing-icon="i-lucide-chevron-up"
          color="neutral"
          :variant="anyShown ? 'soft' : 'ghost'"
          aria-label="Panels"
        />
      </BaseTooltip>
    </BaseDropdownMenu>
    <template v-else>
      <BaseTooltip v-for="panel in panels" :key="panel.id" :text="panel.label" :kbds="panel.key ? [panel.key] : undefined">
        <BaseButton
          :data-panel-button="panel.id"
          :data-tour="`panel-button-${panel.id}`"
          :icon="panel.icon"
          color="neutral"
          :variant="studio.shown(panel.id) ? 'soft' : 'ghost'"
          :aria-label="panel.label"
          :aria-pressed="studio.shown(panel.id)"
          @click="studio.togglePanel(panel.id)"
        />
      </BaseTooltip>
    </template>
    <template v-if="!zoomFolded">
      <BaseSeparator orientation="vertical" />
      <BaseDropdownMenu :items="studio.zoomMenu" :content="{ side: 'top', align: 'end', sideOffset: 10 }">
        <BaseTooltip text="Zoom">
          <BaseButton class="studio-zoom" :label="zoomLabel" color="neutral" variant="ghost" aria-label="Zoom" />
        </BaseTooltip>
      </BaseDropdownMenu>
    </template>
  </EditorPill>
</template>
