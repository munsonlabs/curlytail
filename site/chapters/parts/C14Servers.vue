<script setup>
import { computed, ref } from 'vue'

/**
 * Chapter 14's picture: the one command's two dev servers, and what each does when something happens. Pick what
 * happens to follow it through them.
 */
const EVENTS = {
  save: {
    label: 'You save the kit',
    steps: [
      { at: 'feed', text: 'curlytail()’s own Vite sees the change, and builds studio/index.js again, Vue and Curlytail left out.' },
      { at: 'feed', text: 'app.json is written after it: the files changed, so its version did.' },
      { at: 'studio', text: 'You reload the studio. It reads /curlytail/app.json fresh (no-cache), sees the new version, and imports the new entry.' },
    ],
  },
  publish: {
    label: 'You publish',
    steps: [
      { at: 'studio', text: 'PUT /api/published/stories/…: toNodeMiddleware turns Node’s request into a Request, and handler.fetch answers it.' },
      { at: 'studio', text: 'It came to localhost, so localOnly lets it in; fileStorage writes it under the studio’s data folder.' },
      { at: 'feed', text: 'The feed reads /published/stories/index.json from the studio, as it would deployed: open to any address.' },
    ],
  },
  stranger: {
    label: 'Another machine asks',
    steps: [
      { at: 'studio', text: 'A laptop on your network asks for /api/published/…: its Host isn’t localhost, so the API answers 403.' },
      { at: 'studio', text: '/published/ still answers it: what’s published is open, here as deployed.' },
      { at: 'feed', text: 'The install answers any origin too: it’s what a studio somewhere else would load.' },
    ],
  },
}

const happening = ref('save')
const event = computed(() => EVENTS[happening.value])
const stepsAt = (server) => event.value.steps.map((step, at) => ({ ...step, n: at + 1 })).filter((step) => step.at === server)
</script>

<template>
  <section class="c14">
    <header class="c14-head">
      <span class="c14-badge">Picture</span>
      <strong>One command, two dev servers</strong>
      <div class="c14-events" role="group" aria-label="What happens">
        <button
          v-for="(each, key) in EVENTS"
          :key="key"
          type="button"
          class="c14-event"
          :aria-pressed="happening === key"
          @click="happening = key"
        >
          {{ each.label }}
        </button>
      </div>
    </header>
    <div class="c14-servers">
      <div class="c14-server">
        <h4 class="c14-server-name">The feed’s <code>vite dev</code> <span>pages, and /curlytail/</span></h4>
        <ol class="c14-steps">
          <li v-for="step in stepsAt('feed')" :key="step.n" class="c14-step">
            <span class="c14-step-n">{{ step.n }}</span>{{ step.text }}
          </li>
        </ol>
      </div>
      <div class="c14-server">
        <h4 class="c14-server-name">The studio’s <code>vite dev</code> <span>its page, /api/ and /published/</span></h4>
        <ol class="c14-steps">
          <li v-for="step in stepsAt('studio')" :key="step.n" class="c14-step">
            <span class="c14-step-n">{{ step.n }}</span>{{ step.text }}
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c14 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c14-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c14-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c14-events {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-left: auto;
}
.c14-event {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 0.25rem 0.7rem;
  font-size: 0.8rem;
}
.c14-event[aria-pressed='true'] {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c14-servers {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c14-server {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c14-server-name {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
}
.c14-server-name span {
  display: block;
  margin-top: 0.15rem;
  font-weight: 400;
  font-size: 0.75rem;
  color: var(--muted);
}
.c14-steps {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.85rem;
}
.c14-step {
  display: flex;
  gap: 0.5rem;
}
.c14-step-n {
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
@media (max-width: 640px) {
  .c14-servers {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
