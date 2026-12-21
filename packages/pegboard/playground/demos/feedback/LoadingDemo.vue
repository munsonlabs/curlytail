<script setup lang="ts">
import { ref } from 'vue'
import { BaseIcon, BaseSkeleton, CardGridSkeleton, EditorSegmented, EditorSkeleton, LoadError } from '@curlytail/pegboard'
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
        <template #body>
          <div class="loading-demo-frame">
            <BaseSkeleton class="loading-demo-label" />
            <div class="loading-demo-card">
              <BaseSkeleton class="loading-demo-picture" />
              <BaseSkeleton class="loading-demo-line" />
              <BaseSkeleton class="loading-demo-line loading-demo-line-short" />
            </div>
          </div>
        </template>
      </EditorSkeleton>
      <EditorSkeleton v-else-if="shape === 'grid'" :tools="2" name="Home page" label="Opening Home page…">
        <template #body>
          <div class="loading-demo-grid">
            <div v-for="card in 7" :key="card" class="loading-demo-card">
              <BaseSkeleton class="loading-demo-picture" />
              <BaseSkeleton class="loading-demo-line" />
              <BaseSkeleton class="loading-demo-line loading-demo-line-short" />
            </div>
          </div>
        </template>
      </EditorSkeleton>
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
.loading-demo-frame {
  display: flex;
  width: min(22.5rem, 100% - 2rem);
  flex-direction: column;
  gap: 0.625rem;
}
.loading-demo-label {
  width: 6rem;
  height: 0.625rem;
}
.loading-demo-card {
  display: flex;
  flex-direction: column;
  gap: 0.625rem;
  padding: 1rem;
  border-radius: 0.75rem;
  background: var(--editor-surface);
  box-shadow: 0 8px 24px -12px rgb(0 0 0 / 0.18);
}
.loading-demo-picture {
  height: 11rem;
  border-radius: 0.5rem;
}
.loading-demo-line {
  height: 0.75rem;
}
.loading-demo-line-short {
  width: 60%;
}
/* A grid editor's: its slots, the first two wide, one column on a phone. */
.loading-demo-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-content: start;
  align-self: stretch;
  justify-self: stretch;
  gap: 0.75rem;
  padding: 6.5rem 1.5rem 0;
}
.loading-demo-grid > :first-child {
  grid-column: span 2;
}
@media (max-width: 40rem) {
  .loading-demo-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .loading-demo-grid > :first-child {
    grid-column: auto;
  }
}
</style>
