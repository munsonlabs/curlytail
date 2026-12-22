<script setup lang="ts">
import { BaseBadge, BaseButton, CardGrid, PageHero } from '@curlytail/pegboard'
import { SOURCE } from '../navigation'
import SiteMark from '../SiteMark.vue'
import LandingCard from './LandingCard.vue'
import LandingPhone from './LandingPhone.vue'

const SECTIONS = [
  {
    title: 'Getting started',
    to: '/guide/getting-started/introduction',
    description: 'What Curlytail is, installing it into an app, and how its parts fit together.',
    icon: 'i-lucide-rocket',
  },
  {
    title: 'Core concepts',
    to: '/core/concepts/overview',
    description: 'Kits and blocks, matching and variants, tokens and themes, libraries and layouts.',
    icon: 'i-lucide-boxes',
  },
  {
    title: 'The studio',
    to: '/studio-package/the-studio/overview',
    description: 'Its modules, editing on the canvas, the AI, releases and channels, and the layout editor.',
    icon: 'i-lucide-pen-tool',
  },
  {
    title: 'Guides',
    to: '/guide/guides/overview',
    description: 'Task by task, from your own composables to deploying a studio and running it.',
    icon: 'i-lucide-book-open',
  },
]
</script>

<template>
  <section class="landing-hero">
    <div class="landing-hero-top">
      <PageHero
        still
        :ui="{ root: 'landing-hero-words', title: 'landing-hero-title', description: 'landing-hero-description', below: 'landing-hero-below' }"
      >
        <template #mark><SiteMark /></template>
        <template #title>Widgets as <em>JSON</em>, drawn by your app’s own components.</template>
        <template #description>
          An app gives Curlytail a kit: its data, its actions, its blocks. From then on its widgets change without a release of the app. They’re
          edited in the studio, published by the server, and loaded by the app as it runs.
        </template>
        <template #below>
          <BaseBadge label="Open source · MIT · being built" color="primary" variant="subtle" />
          <div class="landing-hero-actions">
            <BaseButton to="/guide/getting-started/introduction" label="Get started" trailing-icon="i-lucide-arrow-right" size="lg" />
            <BaseButton :to="SOURCE" target="_blank" label="View on GitHub" icon="i-lucide-github" color="neutral" variant="outline" size="lg" />
          </div>
        </template>
      </PageHero>
      <LandingPhone />
    </div>
    <nav aria-label="The docs’ sections">
      <CardGrid :columns="4">
        <LandingCard v-for="section in SECTIONS" :key="section.title" v-bind="section" />
      </CardGrid>
    </nav>
  </section>
</template>

<style scoped>
.landing-hero {
  display: grid;
  gap: 2.5rem;
  max-width: 72rem;
  margin-inline: auto;
  padding-block: 1.5rem 1rem;
}

.landing-hero-top {
  display: grid;
  gap: 2.5rem;
  align-items: center;
}

.landing-hero :deep(.landing-hero-title em) {
  font-style: normal;
  color: var(--editor-primary);
}

.landing-hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-block-start: 1rem;
}

/* Beside the widget, the words line up on its left. */
@media (min-width: 64rem) {
  .landing-hero-top {
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 3.5rem;
  }

  .landing-hero :deep(.landing-hero-words),
  .landing-hero :deep(.landing-hero-below) {
    align-items: start;
    text-align: start;
  }

  .landing-hero :deep(.landing-hero-description) {
    font-size: 1rem;
  }

  .landing-hero-actions {
    justify-content: start;
  }
}
</style>
