<script setup lang="ts">
import { computed } from 'vue'
import { BaseButton, BaseTooltip, EditorPill } from '@curlytail/pegboard'
import { DockDropZones, DockFloating, DockGroup, DockPlaceButton, DockSheet, DockSide, SIDES } from '@curlytail/pegboard/docks'
import type { DockPanel, Docks } from '@curlytail/pegboard/docks'

const props = defineProps<{ docks?: Docks; anchor?: () => Element | undefined }>()
defineSlots<{
  start(): unknown
  end(): unknown
  stage(): unknown
  actions(props: { panel: DockPanel }): unknown
  panel(props: { panel: DockPanel }): unknown
}>()

const clearOf = (taken = '0') => (parseFloat(taken) ? `calc(${taken} + 0.75rem)` : '0px')
const stageInset = computed(() => ({
  insetInlineStart: clearOf(props.docks?.inset.value.start),
  insetInlineEnd: clearOf(props.docks?.inset.value.end),
}))
</script>

<template>
  <div class="studio-frame">
    <div class="studio-frame-bars">
      <EditorPill role="toolbar" aria-label="Studio"><slot name="start" /></EditorPill>
      <EditorPill v-if="docks" role="toolbar" aria-label="Panels">
        <BaseTooltip v-for="panel in docks.panelList.value" :key="panel.id" :text="panel.label">
          <BaseButton
            :icon="panel.icon"
            :color="docks.shown(panel.id) ? 'primary' : 'neutral'"
            variant="ghost"
            :aria-label="panel.label"
            :aria-pressed="docks.shown(panel.id)"
            @click="docks.togglePanel(panel.id)"
          />
        </BaseTooltip>
      </EditorPill>
      <EditorPill role="toolbar" aria-label="App"><slot name="end" /></EditorPill>
    </div>
    <div class="studio-frame-work">
      <main class="studio-frame-stage" :style="stageInset"><slot name="stage" /></main>
      <template v-if="docks">
        <DockSide v-for="side in SIDES" :key="side" :docks="docks" :side="side" class="studio-frame-dock" :class="`studio-frame-dock-${side}`">
          <template #group="{ group }">
            <DockGroup :docks="docks" :group="group">
              <template #actions="{ panel }"><slot name="actions" :panel="panel" /></template>
              <template #default="{ panel }">
                <div class="studio-frame-panel"><slot name="panel" :panel="panel" /></div>
              </template>
            </DockGroup>
          </template>
        </DockSide>
        <DockFloating v-for="panel in docks.floatingOpen.value" :key="panel.id" :docks="docks" :panel="panel" :anchor="anchor ?? (() => undefined)">
          <DockGroup :docks="docks" :group="{ active: panel, panels: [panel] }">
            <template #actions>
              <slot name="actions" :panel="panel" />
              <DockPlaceButton :id="panel.id" :docks="docks" />
            </template>
            <div class="studio-frame-panel"><slot name="panel" :panel="panel" /></div>
          </DockGroup>
        </DockFloating>
      </template>
    </div>
    <template v-if="docks">
      <DockSheet :docks="docks">
        <template #actions="{ panel }"><slot name="actions" :panel="panel" /></template>
        <template #default="{ panel }">
          <div class="studio-frame-panel"><slot name="panel" :panel="panel" /></div>
        </template>
      </DockSheet>
      <DockDropZones :docks="docks" />
    </template>
  </div>
</template>

<style scoped>
.studio-frame {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  height: 100dvh;
  padding: 0.75rem;
}

.studio-frame-bars {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: space-between;
}

.studio-frame-work {
  position: relative;
  flex: 1;
  min-height: 0;
}

.studio-frame-stage,
.studio-frame-dock {
  position: absolute;
  inset-block: 0;
}

.studio-frame-stage {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
}

.studio-frame-dock-start {
  inset-inline-start: 0;
}

.studio-frame-dock-end {
  inset-inline-end: 0;
}

.studio-frame-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow-y: auto;
}
</style>
