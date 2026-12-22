<script setup lang="ts">
import { BaseButton, EditorSurface } from '@curlytail/pegboard'
import { SOURCE } from '../navigation'
</script>

<template>
  <EditorSurface as="section" class="landing-start editor-stage">
    <div class="landing-start-text">
      <h2 class="landing-start-title">Start in five minutes</h2>
      <p class="landing-start-words">Install core into a Vue app, give it a kit, and draw your first widget, then load it from a library.</p>
    </div>
    <div class="landing-start-actions">
      <BaseButton to="/guide/getting-started/installing" label="Install" trailing-icon="i-lucide-arrow-right" size="lg" />
      <BaseButton :to="SOURCE" target="_blank" label="GitHub" icon="i-lucide-github" color="neutral" variant="outline" size="lg" />
    </div>
  </EditorSurface>
</template>

<style scoped>
.landing-start {
  display: grid;
  justify-items: center;
  gap: 0.75rem;
  max-width: 72rem;
  margin: 2rem auto 0;
  padding: 2.5rem 1.5rem;
  border-radius: var(--editor-radius-surface);
  text-align: center;
}

.landing-start-text {
  display: grid;
  justify-items: inherit;
  gap: 0.5rem;
}

.landing-start-title {
  font-size: 2rem;
  line-height: 2.5rem;
  font-weight: 800;
  letter-spacing: -0.035em;
}

.landing-start-words {
  max-width: 34rem;
  color: var(--editor-text-muted);
}

.landing-start-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-block-start: 0.75rem;
}

/* Wide enough, its words on the left and its buttons on the right. */
@media (min-width: 48rem) {
  .landing-start {
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    justify-items: start;
    padding: 2rem 2.5rem;
    text-align: start;
  }

  .landing-start-actions {
    margin-block-start: 0;
  }
}
</style>
