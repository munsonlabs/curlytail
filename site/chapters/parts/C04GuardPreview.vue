<script setup>
import { ref, watch } from 'vue'
import { coreAt } from '../../solutions.js'
import { createPaywallKit, paywallCard, paywallStories } from '../../demo/c04Kit.js'
import PhoneFrame from '../../components/PhoneFrame.vue'

/**
 * Chapter 4's preview: a card drawn by milestone 4's solution, with a kit whose guard is a paywall. Tap Read, Save or
 * the card itself, and the log shows what the guard said, what ran, and what the track was told.
 */
const { Widget } = coreAt(4)

const storyAt = ref(1)
const isSubscriber = ref(false)
const asksFirst = ref(false)
const paywallFor = ref(undefined)
const entries = ref([])
let counter = 0

function log(kind, text) {
  entries.value = [{ id: ++counter, kind, text }, ...entries.value].slice(0, 9)
}

const kit = createPaywallKit({
  isSubscriber: () => isSubscriber.value,
  asksFirst: () => asksFirst.value,
  onAsked: ({ action }) => log('guard', `asked about ${action}${asksFirst.value ? ': it answers in a moment…' : ''}`),
  onBlocked: (story) => (paywallFor.value = story),
  onRan: (text) => log('ran', text),
  onTrack: ({ type, widget, node, action, blocked }) => log(blocked ? 'blocked' : 'track', `${type} ${action} on "${node}" in "${widget}", blocked: ${blocked}`),
})

// Another story, or a reader who now subscribes: the paywall that was open is about something else.
watch([storyAt, isSubscriber], () => (paywallFor.value = undefined))

function subscribe() {
  isSubscriber.value = true
}
</script>

<template>
  <section class="c04">
    <header class="c04-head">
      <span class="c04-badge">Live</span>
      <strong>Try it: a paywall in the guard</strong>
      <span class="c04-hint">Tap Read, Save, or the card itself. The members’ story is guarded; the free one isn’t.</span>
    </header>
    <div class="c04-body">
      <div class="c04-side">
        <fieldset class="c04-controls">
          <legend>The story</legend>
          <label v-for="(story, at) in paywallStories" :key="story.id" class="c04-choice">
            <input v-model="storyAt" type="radio" name="c04-story" :value="at" />
            {{ story.premium ? 'Members only' : 'Free to read' }}
          </label>
        </fieldset>
        <fieldset class="c04-controls">
          <legend>The reader and the guard</legend>
          <label class="c04-choice"><input v-model="isSubscriber" type="checkbox" /> The reader subscribes</label>
          <label class="c04-choice"><input v-model="asksFirst" type="checkbox" /> The guard answers with a promise</label>
        </fieldset>
        <div class="c04-log">
          <div class="c04-log-head">
            <span>What happened, newest first</span>
            <button type="button" class="c04-clear" @click="entries = []">Clear</button>
          </div>
          <p v-if="!entries.length" class="c04-empty">Nothing yet: tap something in the phone.</p>
          <ol v-else class="c04-entries">
            <li v-for="entry in entries" :key="entry.id" class="c04-entry" :class="`c04-entry--${entry.kind}`">
              <span class="c04-kind">{{ entry.kind }}</span>
              <span>{{ entry.text }}</span>
            </li>
          </ol>
        </div>
      </div>
      <div class="c04-phone">
        <PhoneFrame label="What the reader sees">
          <div class="c04-screen">
            <component :is="Widget" :kit="kit" :definition="paywallCard" :data="paywallStories[storyAt]" />
            <div v-if="paywallFor" class="c04-paywall" role="dialog" aria-label="Paywall">
              <strong>Members only</strong>
              <p>The guard stopped “{{ paywallFor.title }}”. In an app, this is where its paywall opens.</p>
              <div class="c04-paywall-buttons">
                <button type="button" class="c04-paywall-yes" @click="subscribe">Subscribe</button>
                <button type="button" class="c04-paywall-no" @click="paywallFor = undefined">Not now</button>
              </div>
            </div>
          </div>
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c04 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c04-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c04-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c04-hint {
  flex: 1;
  color: var(--muted);
  font-size: 0.85rem;
}
.c04-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
}
.c04-side {
  display: grid;
  gap: 0.75rem;
  align-content: start;
}
.c04-controls {
  margin: 0;
  padding: 0.6rem 0.85rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c04-controls legend {
  padding: 0 0.3rem;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.c04-choice {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  padding: 0.15rem 0;
}
.c04-choice input {
  accent-color: var(--accent);
}
.c04-log {
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 0.78rem;
  min-height: 12rem;
}
.c04-log-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.45rem 0.75rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: #9aa1ae;
}
.c04-clear {
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: #c9ced8;
  border-radius: 7px;
  padding: 0.1rem 0.55rem;
  font-size: 0.72rem;
}
.c04-empty {
  margin: 0;
  padding: 0.75rem;
  color: #6b7385;
}
.c04-entries {
  list-style: none;
  margin: 0;
  padding: 0.4rem 0;
}
.c04-entry {
  display: grid;
  grid-template-columns: 4.6rem minmax(0, 1fr);
  gap: 0.5rem;
  padding: 0.2rem 0.75rem;
  line-height: 1.45;
}
.c04-kind {
  color: #6b7385;
}
.c04-entry--ran .c04-kind {
  color: #34d399;
}
.c04-entry--guard .c04-kind {
  color: #7cc4ff;
}
.c04-entry--track .c04-kind {
  color: #e0a8ff;
}
.c04-entry--blocked .c04-kind,
.c04-entry--blocked {
  color: #f5c66b;
}
.c04-phone {
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.c04-screen {
  position: relative;
  min-height: 300px;
}
.c04-screen :deep(.is-clickable) {
  cursor: pointer;
}
.c04-paywall {
  position: absolute;
  inset: auto -4px -8px;
  padding: 1rem;
  border-radius: 18px;
  background: #18181b;
  color: #fafafa;
  box-shadow: 0 -12px 30px -10px rgba(0, 0, 0, 0.5);
}
.c04-paywall p {
  margin: 0.35rem 0 0.75rem;
  font-size: 0.85rem;
  color: #d4d4d8;
}
.c04-paywall-buttons {
  display: flex;
  gap: 0.5rem;
}
.c04-paywall-yes,
.c04-paywall-no {
  border-radius: 999px;
  padding: 0.3rem 0.9rem;
  font-size: 0.85rem;
  border: 1px solid #ff7a3d;
}
.c04-paywall-yes {
  background: var(--gradient);
  color: #fff;
  border-color: transparent;
}
.c04-paywall-no {
  background: transparent;
  color: #fafafa;
  border-color: rgba(255, 255, 255, 0.25);
}
@media (max-width: 860px) {
  .c04-body {
    grid-template-columns: 1fr;
  }
}
</style>
