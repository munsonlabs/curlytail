<script setup lang="ts">
import { Card, CopyButton } from '@curlytail/pegboard'
import { INSTALL_CORE, PREVIEW } from './installs'
import LandingSection from './LandingSection.vue'

const PACKAGES = [
  {
    title: 'Core',
    to: '/core/getting-started/introduction',
    description: 'Draws widgets in your app: <Widget>, the kit and the library loader.',
    icon: 'i-lucide-puzzle',
    install: INSTALL_CORE,
  },
  {
    title: 'SDK',
    to: '/sdk/getting-started/introduction',
    description: 'The curlytail command, the server’s client, and a kit’s checks.',
    icon: 'i-lucide-terminal',
    install: `npm install ${PREVIEW}/core@main ${PREVIEW}/sdk@main`,
  },
  {
    title: 'Pegboard',
    to: '/pegboard/getting-started/introduction',
    description: 'The UI kit the studio and these docs are made of, for an editor of your own.',
    icon: 'i-lucide-layout-panel-left',
    install: `npm install vue reka-ui @vueuse/core @munsonlabs/sigil ${PREVIEW}/pegboard@main`,
  },
  {
    title: 'AI command',
    to: '/ai-command/getting-started/introduction',
    description: 'The studio’s AI on your own login, and a kit’s tools for an agent.',
    icon: 'i-lucide-sparkles',
    install: `npx ${PREVIEW}/ai-cli@main serve --origin https://studio.example.com`,
  },
  {
    title: 'Studio',
    to: '/studio-package/getting-started/introduction',
    description: 'The whole studio as an app, its pages and its host.',
    icon: 'i-lucide-app-window',
    install: `npm install ${PREVIEW}/studio@main ${PREVIEW}/core@main ${PREVIEW}/sdk@main ${PREVIEW}/pegboard@main vue`,
  },
]
</script>

<template>
  <LandingSection
    eyebrow="The packages"
    title="Take only what you need"
    description="Each from its preview build until it’s on npm, and a tab of these docs each."
  >
    <div class="landing-packages">
      <Card v-for="pack in PACKAGES" :key="pack.title" :icon="pack.icon" color="primary" class="landing-package">
        <template #title>
          <RouterLink :to="pack.to" class="landing-package-link">{{ pack.title }}</RouterLink>
        </template>
        <template #description>{{ pack.description }}</template>
        <div class="landing-package-install">
          <code class="landing-package-line">{{ pack.install }}</code>
          <CopyButton :text="pack.install" icon-only class="landing-package-copy" />
        </div>
      </Card>
    </div>
  </LandingSection>
</template>

<style scoped>
.landing-packages {
  display: grid;
  gap: 0.5rem;
}

.landing-package {
  position: relative;
}

/* Wide enough, each a row: what it is on the left, its install line on the right. */
@media (min-width: 56rem) {
  .landing-package {
    --card-padding: 0.75rem;
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
    align-items: center;
  }
}

.landing-package:hover {
  border-color: var(--editor-border-strong);
}

/* The whole card opens its tab, as its title does; the copy button sits over that. */
.landing-package-link::after {
  content: '';
  position: absolute;
  inset: 0;
}

.landing-package-link:focus-visible {
  outline: none;
}

.landing-package:has(.landing-package-link:focus-visible) {
  outline: 2px solid var(--editor-primary);
  outline-offset: 2px;
}

/* Over the card's link, so its line scrolls sideways and its button copies. */
.landing-package-install {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.375rem 0.25rem 0.375rem 0.625rem;
  border-radius: var(--editor-radius-card);
  background: var(--editor-field);
}

.landing-package-line {
  flex: 1;
  min-width: 0;
  padding-block: 0.25rem;
  font-family: var(--editor-font-mono);
  font-size: 0.71875rem;
  line-height: 1.1rem;
  color: var(--editor-text-muted);
  white-space: nowrap;
  overflow-x: auto;
  scrollbar-width: thin;
  /* A line longer than its box fades at the edge, so it reads as scrolling; the padding lets its end scroll clear. */
  padding-inline-end: 2rem;
  mask-image: linear-gradient(to right, #000 calc(100% - 2rem), transparent);
}

.landing-package-copy {
  flex: none;
}
</style>
