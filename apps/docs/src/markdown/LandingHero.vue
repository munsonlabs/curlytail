<script setup lang="ts">
import { BaseBadge, BaseButton, CardGrid, CopyButton, PageHero } from '@curlytail/pegboard'
import { SOURCE } from '../navigation'
import { INSTALL_CORE } from './installs'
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
        :ui="{
          root: 'landing-hero-words',
          mark: 'landing-hero-eyebrow',
          title: 'landing-hero-title',
          description: 'landing-hero-description',
          below: 'landing-hero-below',
        }"
      >
        <template #mark><BaseBadge label="Being built" color="primary" variant="subtle" /></template>
        <template #title>Widgets as <em>JSON</em>, drawn by your app’s own components.</template>
        <template #description>
          An app gives Curlytail a kit: its data, its actions, its blocks. From then on its widgets change without a release of the app. They’re
          edited in the studio, published by the server, and loaded by the app as it runs.
        </template>
        <template #below>
          <div class="landing-hero-actions">
            <BaseButton to="/guide/getting-started/introduction" label="Get started" trailing-icon="i-lucide-arrow-right" size="lg" />
            <BaseButton :to="SOURCE" target="_blank" label="View on GitHub" icon="i-lucide-github" color="neutral" variant="outline" size="lg" />
          </div>
          <div class="landing-hero-install">
            <code class="landing-hero-install-line">{{ INSTALL_CORE }}</code>
            <CopyButton :text="INSTALL_CORE" icon-only />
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
  position: relative;
  isolation: isolate;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 2.5rem;
  align-items: center;
}

/* Behind it, the canvas's dots, fading out at the edges. */
.landing-hero-top::before {
  content: '';
  position: absolute;
  inset: -5rem 0 -2rem;
  z-index: -1;
  pointer-events: none;
  background: radial-gradient(circle at 1px 1px, color-mix(in oklab, var(--editor-text) 11%, transparent) 1px, transparent 0) 0 0 / 22px 22px;
  mask-image: radial-gradient(65% 70% at 50% 45%, #000 35%, transparent 85%);
}

/* The eyebrow where a mark would be: as wide as its words, not the mark's square. */
.landing-hero :deep(.landing-hero-eyebrow) {
  width: auto;
  --page-hero-mark-gap: 1.25rem;
}

.landing-hero :deep(.landing-hero-eyebrow > *) {
  width: auto;
}

.landing-hero :deep(.landing-hero-title em) {
  font-style: normal;
  background: linear-gradient(120deg, var(--editor-primary), color-mix(in oklab, var(--editor-primary) 60%, light-dark(#000, #fff)));
  background-clip: text;
  color: transparent;
}

.landing-hero-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-block-start: 1.5rem;
}

.landing-hero-install {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  width: 100%;
  margin-block-start: 1rem;
  padding: 0.25rem 0.25rem 0.25rem 0.75rem;
  border: 1px solid var(--editor-border);
  border-radius: var(--editor-radius-card);
  background: var(--editor-field);
}

/* A line longer than its box fades at the edge, so it reads as scrolling; the padding lets its end scroll clear. */
.landing-hero-install-line {
  flex: 1;
  min-width: 0;
  padding-inline-end: 2rem;
  font-family: var(--editor-font-mono);
  font-size: 0.75rem;
  color: var(--editor-text-muted);
  white-space: nowrap;
  overflow-x: auto;
  scrollbar-width: none;
  mask-image: linear-gradient(to right, #000 calc(100% - 2rem), transparent);
}

/* Beside the phone, the words line up on its left and take the width it leaves. */
@media (min-width: 64rem) {
  .landing-hero-top {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 3.5rem;
  }

  .landing-hero :deep(.landing-hero-words),
  .landing-hero :deep(.landing-hero-below) {
    align-items: start;
    text-align: start;
  }

  .landing-hero :deep(.landing-hero-title) {
    font-size: clamp(2.75rem, 4.2vw, 3.75rem);
    line-height: 1.05;
  }

  /* The title takes the width; the words under it stay short enough to read. */
  .landing-hero :deep(.landing-hero-description) {
    max-width: 34rem;
    margin-block-start: 1rem;
    font-size: 1rem;
  }

  .landing-hero-actions {
    justify-content: start;
  }

  .landing-hero-install {
    width: 34rem;
  }
}
</style>
