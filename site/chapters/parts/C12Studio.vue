<script setup>
import { ref, shallowRef } from 'vue'
import { CurlytailStudio } from '@solutions/m12/packages/studio/src/index.js'
import { studioKit, studioSamples, studioWidgets } from '../../demo/c12Studio.js'

/**
 * Chapter 12's live demo: milestone 12's own `<CurlytailStudio>`, mounted in the page with a small kit, two widgets
 * and stories to draw them with. The page keeps the widgets, as an app does, and counts each new list it's handed.
 */
const widgets = shallowRef(studioWidgets)
const handed = ref(0)
const mounted = ref(0)

function take(next) {
  widgets.value = next
  handed.value++
}

function reset() {
  widgets.value = studioWidgets
  handed.value = 0
  mounted.value++
}
</script>

<template>
  <section class="c12">
    <header class="c12-head">
      <span class="c12-badge">Live</span>
      <strong>Try it: your studio, running</strong>
      <span class="c12-hint">Click a block, change a prop, type in the JSON, undo. The page has been handed {{ handed }} new list{{ handed === 1 ? '' : 's' }} of widgets.</span>
      <button type="button" class="c12-button" @click="reset">Reset</button>
    </header>
    <div class="c12-frame">
      <CurlytailStudio :key="mounted" :widgets="widgets" :kit="studioKit" :samples="studioSamples" @update:widgets="take" />
    </div>
  </section>
</template>

<style scoped>
.c12 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c12-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c12-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c12-hint {
  flex: 1;
  min-width: 14rem;
  color: var(--muted);
  font-size: 0.85rem;
}
.c12-button {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 0.2rem 0.65rem;
  font-size: 0.8rem;
}
/* The studio is drawn as it is in an app of its own: light, with its own colours, in a box of the page's. */
.c12-frame {
  height: 640px;
  overflow: auto;
  background: var(--phone-bg);
  color: var(--phone-text);
  color-scheme: light;
}
.c12 .c12-frame :deep(.studio) {
  min-height: 100%;
}
.c12 .c12-frame :deep(h2) {
  margin: 0;
  font-size: 1rem;
  letter-spacing: normal;
}
.c12 .c12-frame :deep(.json-panel-text) {
  min-height: 220px;
}
@media (max-width: 860px) {
  .c12-frame {
    height: auto;
  }
  .c12 .c12-frame :deep(.studio) {
    grid-template-columns: 1fr;
  }
  .c12 .c12-frame :deep(.studio-side) {
    border-left: none;
  }
}
</style>
