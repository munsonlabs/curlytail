<script setup>
import { computed, ref } from 'vue'

/**
 * Chapter 13's picture: the two sites, and what goes each way between them. The kit goes from the app to the studio
 * as the app is built; the widgets go from the studio to the app as they're published. Pick a way to follow it.
 */
const FLOWS = {
  kit: {
    label: 'The kit: app → studio',
    steps: [
      { at: 'app', text: 'The feed is built: its kit is in its own bundle, and a copy is installed at /curlytail/.' },
      { at: 'app', text: '/curlytail/app.json says what’s installed: { format, id, name, version, files }.' },
      { at: 'studio', text: 'You type the app’s address. The studio reads app.json fresh, and refuses it in a sentence if it can’t.' },
      { at: 'studio', text: 'shareModules(), then import studio/index.js: { kit, samples, widgets }, drawn with the studio’s own Vue and Curlytail.' },
    ],
  },
  widgets: {
    label: 'The widgets: studio → app',
    steps: [
      { at: 'studio', text: 'It starts from what’s published at /published/stories/, else from the entry’s own widgets.' },
      { at: 'studio', text: 'Publish: PUT /api/published/stories/…, a file per widget named by its hash, the index last. /api/ is locked.' },
      { at: 'app', text: 'The feed asks the studio for /published/stories/index.json: no-cache, so it’s always the newest.' },
      { at: 'app', text: 'Each widget file it needs, kept for good (immutable): its name changes when it does.' },
    ],
  },
}

const way = ref('kit')
const flow = computed(() => FLOWS[way.value])
const stepsAt = (site) => flow.value.steps.map((step, at) => ({ ...step, n: at + 1 })).filter((step) => step.at === site)
</script>

<template>
  <section class="c13">
    <header class="c13-head">
      <span class="c13-badge">Picture</span>
      <strong>Two sites, two ways</strong>
      <div class="c13-ways" role="group" aria-label="Which way">
        <button
          v-for="(each, key) in FLOWS"
          :key="key"
          type="button"
          class="c13-way"
          :aria-pressed="way === key"
          @click="way = key"
        >
          {{ each.label }}
        </button>
      </div>
    </header>
    <div class="c13-sites" :class="`c13-sites--${way}`">
      <div class="c13-site">
        <h4 class="c13-site-name">The app <code>app.example.com</code></h4>
        <ol class="c13-steps">
          <li v-for="step in stepsAt('app')" :key="step.n" class="c13-step">
            <span class="c13-step-n">{{ step.n }}</span>{{ step.text }}
          </li>
        </ol>
      </div>
      <div class="c13-arrow" aria-hidden="true">{{ way === 'kit' ? '→' : '←' }}</div>
      <div class="c13-site">
        <h4 class="c13-site-name">The studio <code>studio.example.com</code></h4>
        <ol class="c13-steps">
          <li v-for="step in stepsAt('studio')" :key="step.n" class="c13-step">
            <span class="c13-step-n">{{ step.n }}</span>{{ step.text }}
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c13 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c13-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c13-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c13-ways {
  display: flex;
  gap: 0.4rem;
  margin-left: auto;
}
.c13-way {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 0.25rem 0.7rem;
  font-size: 0.8rem;
}
.c13-way[aria-pressed='true'] {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c13-sites {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
  padding: 1rem;
}
.c13-site {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c13-site-name {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
}
.c13-site-name code {
  margin-left: 0.3rem;
  font-size: 0.75rem;
  color: var(--muted);
}
.c13-steps {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.85rem;
}
.c13-step {
  display: flex;
  gap: 0.5rem;
}
.c13-step-n {
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 1.3rem;
  height: 1.3rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.72rem;
  font-weight: 700;
}
.c13-arrow {
  align-self: center;
  font-size: 1.6rem;
  color: var(--accent);
}
@media (max-width: 640px) {
  .c13-sites {
    grid-template-columns: minmax(0, 1fr);
  }
  .c13-arrow {
    justify-self: center;
    transform: rotate(90deg);
  }
}
</style>
