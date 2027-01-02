<script setup lang="ts">
import { Card, CardGrid } from '@curlytail/pegboard'

// Each part of a kit as Making a kit builds it, linking to its step on the page (its heading's anchor).
const PARTS = [
  { step: '_1-start-from-your-data', title: '1. Your data', description: 'What your app already has, as it has it', icon: 'i-lucide-database' },
  { step: '_2-sources-what-a-widget-reads', title: '2. Sources', description: 'What a widget reads, by a path', icon: 'i-lucide-plug' },
  { step: '_3-blocks-what-it-draws', title: '3. Blocks', description: 'The built-ins, and one of your own', icon: 'i-lucide-blocks' },
  { step: '_4-how-it-looks', title: '4. How it looks', description: 'Its themes, and tokens of its own', icon: 'i-lucide-palette' },
  {
    step: '_5-hooks-and-readers',
    title: '5. Hooks and readers',
    description: 'Before an action, after it, and fetching',
    icon: 'i-lucide-shield-check',
  },
  { step: '_6-samples', title: '6. Samples', description: 'What a studio draws your widgets with', icon: 'i-lucide-files' },
  { step: '_7-into-a-studio', title: '7. Into a studio', description: 'The studio entry, and the plugin building it', icon: 'i-lucide-app-window' },
  { step: '_8-pages-the-app-opens-whole', title: '8. Webviews', description: 'Pages your app opens whole', icon: 'i-lucide-smartphone' },
]
</script>

<template>
  <nav class="guide-kit-map" aria-label="The parts of a kit">
    <CardGrid :columns="2">
      <a v-for="part in PARTS" :key="part.step" :href="`#${part.step}`" class="guide-kit-map-link">
        <Card :title="part.title" :description="part.description" :icon="part.icon" color="primary" class="guide-kit-map-card" />
      </a>
    </CardGrid>
  </nav>
</template>

<style scoped>
.guide-kit-map {
  margin: 1.5rem 0;
}

.guide-kit-map-link {
  display: grid;
  border-radius: var(--editor-radius-surface);
  color: inherit;
  text-decoration: none;
}

.guide-kit-map-link:hover .guide-kit-map-card {
  border-color: var(--editor-border-strong);
}
</style>
