<script setup lang="ts">
import { BaseButton, BaseIcon, EditorPill, prefersReducedMotion } from '@curlytail/pegboard'
import { site } from 'virtual:docs-site'
import { NPM, PREVIEWS, SOURCE, firstPageOf } from './navigation'
import SiteMark from './SiteMark.vue'

const GROUPS: { name: string; links: { label: string; to: string; target?: string }[] }[] = [
  {
    name: 'Docs',
    links: [
      { label: 'Guide', to: firstPageOf(site, '/guide') },
      { label: 'Core', to: firstPageOf(site, '/core') },
      { label: 'Studio', to: firstPageOf(site, '/studio-package') },
    ],
  },
  {
    name: 'More',
    links: [
      { label: 'GitHub', to: SOURCE, target: '_blank' },
      { label: 'npm', to: NPM, target: '_blank' },
      { label: 'Previews', to: PREVIEWS, target: '_blank' },
      // A file beside the pages, not a page of the router's.
      { label: 'llms.txt', to: '/llms.txt', target: '_blank' },
    ],
  },
]

const year = new Date().getFullYear()

// Without a script, its `#top` goes there at once; with one, it glides there, unless the reader asked for less motion.
function backToTop(event: MouseEvent) {
  event.preventDefault()
  scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
}
</script>

<template>
  <div class="site-footer">
    <EditorPill class="site-footer-brand">
      <SiteMark class="site-footer-mark" />
      <span>Curlytail · MIT licensed · © {{ year }}</span>
    </EditorPill>

    <nav class="site-footer-groups" aria-label="More of Curlytail">
      <EditorPill v-for="group in GROUPS" :key="group.name" class="site-footer-group">
        <span class="site-footer-group-name">{{ group.name }}</span>
        <BaseButton
          v-for="link in group.links"
          :key="link.label"
          :to="link.to"
          :target="link.target"
          :label="link.label"
          color="neutral"
          variant="ghost"
        />
      </EditorPill>
    </nav>

    <EditorPill class="site-footer-actions">
      <a href="#top" class="site-footer-top" @click="backToTop">
        <BaseIcon name="i-lucide-arrow-up" class="site-footer-top-icon" />
        Back to top
      </a>
    </EditorPill>
  </div>
</template>

<style scoped>
/* Stacked and centred, each a row; side by side once there's room, as the header's pills are, as wide as the home page's
   content rather than the window. */
.site-footer {
  max-width: 72rem;
  margin-inline: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.site-footer-brand {
  gap: 0.5rem;
  padding-inline: 0.75rem;
  color: var(--editor-text-muted);
}

.site-footer-mark {
  height: 1rem;
}

.site-footer-groups {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
}

.site-footer-group-name {
  padding-inline: 0.5rem 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--editor-text-dimmed);
}

.site-footer-top {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  height: 1.75rem;
  padding-inline: 0.5rem 0.625rem;
  border-radius: 0.4375rem;
  color: var(--editor-text-muted);
  font-size: 0.78125rem;
  white-space: nowrap;
  transition: background-color var(--editor-duration) var(--editor-ease-in-out);
}

.site-footer-top:hover {
  background: var(--editor-field);
  color: var(--editor-text);
}

.site-footer-top:focus-visible {
  outline: 2px solid var(--editor-primary);
  outline-offset: 1px;
}

.site-footer-top-icon {
  width: 0.875rem;
  height: 0.875rem;
}

@media (min-width: 75rem) {
  .site-footer {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: start;
    gap: 0.75rem;
  }

  .site-footer-brand {
    justify-self: start;
  }

  .site-footer-actions {
    justify-self: end;
  }
}
</style>
