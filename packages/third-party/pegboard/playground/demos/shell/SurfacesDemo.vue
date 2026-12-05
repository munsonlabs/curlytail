<script setup lang="ts">
import { BaseButton, EditorIconButton, EditorPanelHead, EditorPill, EditorSurface } from '@munsonlabs/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Surfaces">
      <SpecimenItem label="Surface">
        <EditorSurface class="surfaces-demo-panel">
          <EditorPanelHead icon="i-lucide-layers" label="Layers">
            <template #actions>
              <EditorIconButton icon="i-lucide-plus" label="Add a layer" />
              <EditorIconButton icon="i-lucide-ellipsis" label="More" />
            </template>
          </EditorPanelHead>
          <p class="surfaces-demo-body">A hairline edge and a shadow, for a panel.</p>
        </EditorSurface>
      </SpecimenItem>
      <SpecimenItem label="Float">
        <EditorSurface float class="surfaces-demo-panel">
          <EditorPanelHead icon="i-lucide-sliders-horizontal" label="Properties" />
          <p class="surfaces-demo-body">The deeper shadow, for what sits over the canvas.</p>
        </EditorSurface>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Pill">
      <SpecimenItem label="A toolbar">
        <EditorPill>
          <BaseButton icon="i-lucide-undo-2" color="neutral" variant="ghost" aria-label="Undo" />
          <BaseButton icon="i-lucide-redo-2" color="neutral" variant="ghost" aria-label="Redo" />
          <BaseButton color="neutral" label="Publish" />
        </EditorPill>
      </SpecimenItem>
    </SpecimenRow>

    <SpecimenRow label="Stage">
      <SpecimenItem label=".editor-stage">
        <div class="editor-stage surfaces-demo-stage">
          <EditorPill>
            <BaseButton icon="i-lucide-zoom-out" color="neutral" variant="ghost" aria-label="Zoom out" />
            <BaseButton icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" />
          </EditorPill>
        </div>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.surfaces-demo-panel {
  width: 16rem;
}
.surfaces-demo-stage {
  display: grid;
  place-items: center;
  width: 20rem;
  height: 9rem;
  border-radius: var(--editor-radius-card);
  box-shadow: 0 0 0 1px var(--editor-border);
}
.surfaces-demo-body {
  padding: 0.75rem 1rem 1rem;
  font-size: 0.8125rem;
  color: var(--editor-text-muted);
}
</style>
