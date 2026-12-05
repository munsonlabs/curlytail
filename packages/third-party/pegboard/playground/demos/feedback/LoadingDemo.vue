<script setup lang="ts">
import { ref } from 'vue'
import { BaseIcon, CardGridSkeleton, EditorSegmented, EditorSkeleton, LoadError } from '@munsonlabs/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

const SHAPES = [
  { value: 'editor', label: 'An editor' },
  { value: 'grid', label: 'A grid editor' },
  { value: 'cards', label: 'Cards' },
  { value: 'failed', label: 'Failed' },
]
const shape = ref('editor')
const tries = ref(0)
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
async function retry() {
  await wait(1000)
  tries.value++
}
</script>

<template>
  <SpecimenSheet class="loading-demo">
    <SpecimenRow label="While it loads, in its own shape; or why it can’t">
      <EditorSegmented v-model="shape" :items="SHAPES" label="Shape" />
    </SpecimenRow>
    <div class="loading-demo-window">
      <EditorSkeleton v-if="shape === 'editor'" name="Spring issue" label="Opening Spring issue…">
        <template #mark><BaseIcon name="i-lucide-layout-template" /></template>
      </EditorSkeleton>
      <EditorSkeleton v-else-if="shape === 'grid'" layout="grid" :tools="2" name="Home page" label="Opening Home page…" />
      <CardGridSkeleton v-else-if="shape === 'cards'" :cards="3" label="Loading the pages" class="loading-demo-cards" />
      <LoadError
        v-else
        title="No server"
        :description="`Failed to fetch${tries ? ` (tried ${tries + 1} times)` : ''}. Is the server running?`"
        :retry="retry"
        :actions="[{ label: 'Every page', icon: 'i-lucide-arrow-left', color: 'neutral', variant: 'ghost' }]"
      />
    </div>
  </SpecimenSheet>
</template>

<style scoped>
.loading-demo {
  width: min(40rem, 100%);
  justify-items: stretch;
  gap: 1rem;
}
/* The editor's skeleton fills the window; transformed, this box is the window it fills. */
.loading-demo-window {
  position: relative;
  height: 26rem;
  overflow: auto;
  border-radius: var(--editor-radius-card);
  background: var(--editor-surface);
  box-shadow: 0 0 0 1px var(--editor-border);
  transform: translateZ(0);
}
.loading-demo-cards {
  padding: 1rem;
}
</style>
