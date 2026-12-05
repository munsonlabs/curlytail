<script setup lang="ts">
import { ref } from 'vue'
import { BaseButton, BaseCaption, EditorChoice, StageFrame, type ChoiceItem } from '@curlytail/pegboard'
import { SpecimenItem, SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SCHEMES: ChoiceItem[] = [
  { value: 'light', label: 'Light', icon: 'i-lucide-sun' },
  { value: 'dark', label: 'Dark', icon: 'i-lucide-moon' },
]
const scheme = ref<string | number>('light')
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="Framed">
      <SpecimenItem label="A name, tools and a foot">
        <StageFrame class="stage-frame-demo" icon="i-lucide-monitor" label="Preview" :ui="{ body: String(scheme) }">
          <template #tools><EditorChoice v-model="scheme" :items="SCHEMES" label="The stage’s scheme" /></template>
          <div class="stage-frame-demo-card">A card on the stage</div>
          <template #foot><BaseCaption icon="i-lucide-check" text="Drawn by “card”" /></template>
        </StageFrame>
      </SpecimenItem>
      <SpecimenItem label="Its own title">
        <StageFrame class="stage-frame-demo">
          <template #title>
            <span class="stage-frame-demo-path">Widgets /</span>
            <h2 class="stage-frame-demo-name">Story card</h2>
          </template>
          <template #tools><BaseButton icon="i-lucide-zoom-in" color="neutral" variant="ghost" aria-label="Zoom in" /></template>
          <div class="stage-frame-demo-card">A card on the stage</div>
        </StageFrame>
      </SpecimenItem>
    </SpecimenRow>
    <SpecimenRow label="Bare">
      <SpecimenItem label="No head">
        <StageFrame class="stage-frame-demo">
          <div class="stage-frame-demo-card">The stage alone</div>
        </StageFrame>
      </SpecimenItem>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.stage-frame-demo {
  width: 22rem;
  height: 14rem;
}
.stage-frame-demo-card {
  margin: auto;
  padding: 1rem 1.25rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: var(--editor-shadow);
  font-size: 0.8125rem;
}
.stage-frame-demo-path {
  color: var(--editor-text-muted);
}
.stage-frame-demo-name {
  font-weight: 600;
}
</style>
