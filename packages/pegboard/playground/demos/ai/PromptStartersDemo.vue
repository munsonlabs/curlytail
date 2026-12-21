<script setup lang="ts">
import { h, ref } from 'vue'
import { MarkTrail, PromptField, PromptStarters } from '@curlytail/pegboard'
import type { PromptStarter } from '@curlytail/pegboard'
import { SpecimenRow, SpecimenSheet } from '../../app/specimens'

// A paw of the playground's own, in currentColor, for the trail.
const Paw = () =>
  h('svg', { viewBox: '0 0 24 24', fill: 'currentColor' }, [
    h('ellipse', { cx: 12, cy: 16, rx: 5, ry: 4.2 }),
    h('ellipse', { cx: 5.5, cy: 10, rx: 2, ry: 2.6 }),
    h('ellipse', { cx: 9.5, cy: 6.2, rx: 2, ry: 2.6 }),
    h('ellipse', { cx: 14.5, cy: 6.2, rx: 2, ry: 2.6 }),
    h('ellipse', { cx: 18.5, cy: 10, rx: 2, ry: 2.6 }),
  ])

const STARTERS: PromptStarter[] = [
  { id: 'scores', title: 'Live scores', description: 'A card for live football scores', icon: 'i-lucide-trophy', color: '#1fa971' },
  { id: 'podcast', title: 'A podcast', description: 'A card for the newest episode, with a play button', icon: 'i-lucide-mic', color: '#a26bff' },
  { id: 'newest', title: 'The newest five', description: 'A list of the five newest, each with its image', icon: 'i-lucide-list', color: '#4f7bff' },
]
const asked = ref('')
const running = ref(false)
</script>

<template>
  <SpecimenSheet>
    <SpecimenRow label="A request as a card, prints walking behind it, and things to start from under it">
      <div class="prompt-starters-demo">
        <div class="prompt-starters-demo-ask">
          <MarkTrail :mark="Paw" :walking="running" />
          <PromptField
            v-model="asked"
            label="What to make"
            action="Make it"
            placeholder="Describe a widget to make"
            :running="running"
            @send="running = true"
            @stop="running = false"
          />
        </div>
        <PromptStarters :items="STARTERS" @pick="asked = $event.description ?? $event.title" />
      </div>
    </SpecimenRow>
    <SpecimenRow label="While they load, each as big as it will be">
      <div class="prompt-starters-demo">
        <PromptField loading />
        <PromptStarters loading />
      </div>
    </SpecimenRow>
  </SpecimenSheet>
</template>

<style scoped>
.prompt-starters-demo {
  display: flex;
  width: 40rem;
  max-width: 100%;
  flex-direction: column;
  gap: 1.25rem;
  margin: 3rem 7rem;
}
.prompt-starters-demo-ask {
  position: relative;
  isolation: isolate;
}
</style>
