<script setup lang="ts">
import { BaseButton, BaseSplitPanes } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const PANES = [
  { id: 'layers', label: 'Layers', size: 25, minSize: 15, maxSize: 40, collapsible: true, collapsedSize: 8 },
  { id: 'canvas', label: 'Canvas', size: 50, minSize: 30 },
  { id: 'inspector', label: 'Inspector', size: 25, minSize: 20 },
]
const ROWS = [
  { id: 'page', label: 'Page', size: 70, minSize: 30 },
  { id: 'console', label: 'Console', size: 30, minSize: 15 },
]
</script>

<template>
  <SpecimenSheet class="split-demo">
    <SpecimenRow label="Drag a handle, or focus it and use the arrows; the layers fold away">
      <div class="split-demo-frame">
        <BaseSplitPanes :panes="PANES" storage-key="pegboard-playground:split">
          <template #layers="{ collapsed, collapse, expand }">
            <div class="split-demo-pane split-demo-layers">
              <BaseButton
                icon="i-lucide-panel-left"
                color="neutral"
                variant="ghost"
                size="sm"
                :aria-label="collapsed ? 'Show the layers' : 'Hide the layers'"
                :aria-pressed="!collapsed"
                @click="collapsed ? expand() : collapse()"
              />
              <span v-if="!collapsed">Layers</span>
            </div>
          </template>
          <template #canvas>
            <BaseSplitPanes :panes="ROWS" orientation="vertical" :stack="false">
              <template #page><div class="split-demo-pane">Canvas</div></template>
              <template #console><div class="split-demo-pane">Console</div></template>
            </BaseSplitPanes>
          </template>
          <template #inspector><div class="split-demo-pane">Inspector</div></template>
        </BaseSplitPanes>
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.split-demo {
  justify-items: stretch;
  width: min(48rem, 100%);
}
.split-demo-frame {
  width: 100%;
  height: 24rem;
  overflow: hidden;
  border-radius: var(--editor-radius-surface);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
}
.split-demo-pane {
  display: grid;
  place-items: center;
  height: 100%;
  color: var(--editor-text-muted);
  font-size: 0.8125rem;
}
.split-demo-layers {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
}
</style>
