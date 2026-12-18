<script setup>
import { ref, shallowRef } from 'vue'
import { createKit, lightTheme, Widget } from '@solutions/m20/packages/core/src/index.js'
import { FORMATS } from '@solutions/m20/packages/core/src/editing.js'
import { describeKit } from '@solutions/m20/packages/sdk/src/checks/index.js'
import { MAX_ATTEMPTS, askUntilItFits, checkNewWidgets, newWidgetsRequest } from '@solutions/m20/packages/modules/ai/src/requests/index.js'

/**
 * Chapter 20's live part: milestone 20's loop in this page, asking a stand-in model, not an AI. Its first answer has
 * three mistakes; told what the kit found wrong, it puts right what it was told, and the third try fits. One that never
 * listens gives the same answer three times, and is given up on.
 */
const story = { id: 'story', fields: { kind: { type: 'string' }, title: { type: 'string' }, area: { type: 'string' } }, setup: ({ data }) => data.value }
const kit = createKit({ sources: [story], themes: [lightTheme] })
const sample = { id: 'rain', kind: 'weather', title: 'A wet weekend ahead', area: 'The north, from Saturday' }
const asked = { kit, widgets: [], samples: [sample], sampleKey: (each) => each.id }
const blocks = describeKit(kit).blocks.map((block) => block.type)

const prompt = ref('A card for a weather story')
const listens = ref(true)
const tries = ref([])
const kept = shallowRef(undefined)
const gaveUp = ref([])
const asking = ref(false)

const cardOf = ({ block, variant, area }) => ({
  version: FORMATS.definition.write,
  id: 'weather-card',
  name: 'Weather card',
  match: [{ path: 'kind', op: 'equals', value: 'weather' }],
  root: {
    id: 'card',
    type: 'Card',
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'Weather', variant: 'caption' } },
      { id: 'headline', type: block, props: { variant }, bind: { text: 'story.title' } },
      { id: 'area', type: 'Text', bind: { text: area } },
    ],
  },
})

const FIRST = { block: 'Marquee', variant: 'headline', area: 'weather.area' }

// A stand-in for the model: it changes only what the last try's issues named.
async function standIn(request) {
  await new Promise((resolve) => setTimeout(resolve, 450))
  const last = request.attempt?.answer.mistakes ?? FIRST
  const told = request.attempt?.issues.join(' ') ?? ''
  if (!listens.value) return { mistakes: last, widgets: [cardOf(last)] }
  const mistakes = {
    block: told.includes('Marquee') ? 'Text' : last.block,
    variant: told.includes('variant') ? 'title' : last.variant,
    area: told.includes('weather.area') ? 'story.area' : last.area,
  }
  return { mistakes, widgets: [cardOf(mistakes)] }
}

const lineOf = (node) => `${node.type}${node.props?.variant ? ` (${node.props.variant})` : ''}${node.bind?.text ? ` ← ${node.bind.text}` : ''}`

async function ask() {
  tries.value = []
  kept.value = undefined
  gaveUp.value = []
  asking.value = true
  const result = await askUntilItFits({
    asking: 'Writing the widget',
    ask: async (attempt) => {
      const request = newWidgetsRequest({ prompt: prompt.value, ...asked, attempt })
      const at = tries.value.length - 1
      tries.value[at] = { ...tries.value[at], told: attempt?.issues ?? [] }
      const answer = await standIn(request)
      tries.value[at] = { ...tries.value[at], lines: answer.widgets[0].root.children.map(lineOf) }
      return answer
    },
    check: (answer) => checkNewWidgets(asked, answer),
    onStep: (step) => (tries.value = [...tries.value, { step }]),
    onRefused: (issues) => {
      const at = tries.value.length - 1
      tries.value[at] = { ...tries.value[at], issues }
    },
  })
  asking.value = false
  if (result.passed) kept.value = result.passed.next[0]
  else gaveUp.value = result.issues
}
</script>

<template>
  <section class="c20">
    <header class="c20-head">
      <span class="c20-badge">Live</span>
      <strong>Ask until it fits</strong>
      <span class="c20-note">A stand-in model, not an AI: nothing leaves this page.</span>
    </header>
    <div class="c20-body">
      <div class="c20-pane">
        <h4 class="c20-pane-title">You ask</h4>
        <input v-model="prompt" class="c20-input" aria-label="What to ask for" />
        <div class="c20-choice" role="radiogroup" aria-label="The stand-in model">
          <label><input v-model="listens" type="radio" :value="true" /> A model that listens</label>
          <label><input v-model="listens" type="radio" :value="false" /> One that never does</label>
        </div>
        <button type="button" class="c20-button" :disabled="asking" @click="ask">Ask</button>
        <h4 class="c20-pane-title">The kit’s blocks, all the schema allows</h4>
        <p class="c20-blocks">
          <code v-for="block in blocks" :key="block">{{ block }}</code>
        </p>
        <h4 class="c20-pane-title">Kept</h4>
        <div class="c20-screen">
          <Widget v-if="kept" :kit="kit" :definition="kept" :data="sample" />
          <p v-else-if="gaveUp.length" class="c20-refusal">Given up after {{ MAX_ATTEMPTS }} tries: nothing is kept.</p>
          <p v-else class="c20-hint">Nothing yet: ask.</p>
        </div>
      </div>
      <div class="c20-pane">
        <h4 class="c20-pane-title">Each try</h4>
        <p v-if="!tries.length" class="c20-hint">Up to {{ MAX_ATTEMPTS }}, each told what was wrong with the last.</p>
        <ol class="c20-tries">
          <li v-for="(each, at) in tries" :key="at" class="c20-try">
            <strong class="c20-step">{{ each.step }}</strong>
            <p v-if="each.told?.length" class="c20-told">Sent back: {{ each.told.length }} {{ each.told.length === 1 ? 'issue' : 'issues' }}, with its answer</p>
            <ul v-if="each.lines" class="c20-lines">
              <li v-for="line in each.lines" :key="line"><code>Card › {{ line }}</code></li>
            </ul>
            <p v-else class="c20-hint">Asking…</p>
            <ul v-if="each.issues" class="c20-issues">
              <li v-for="issue in each.issues" :key="issue">{{ issue }}</li>
            </ul>
            <p v-else-if="each.lines && kept && at === tries.length - 1" class="c20-fits">Fits the kit: kept.</p>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c20 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c20-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c20-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c20-note {
  font-size: 0.8rem;
  color: var(--muted);
}
.c20-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c20-pane {
  min-width: 0;
  padding: 0.75rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c20-pane-title {
  margin: 0.8rem 0 0.5rem;
  font-size: 0.85rem;
}
.c20-pane-title:first-child {
  margin-top: 0;
}
.c20-input {
  box-sizing: border-box;
  width: 100%;
  margin-bottom: 0.5rem;
  padding: 0.4rem 0.5rem;
  border: 1px solid var(--border);
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--text);
  font: inherit;
  font-size: 0.9rem;
}
.c20-choice {
  display: grid;
  gap: 0.2rem;
  margin-bottom: 0.6rem;
  font-size: 0.82rem;
}
.c20-button {
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--accent);
  border-radius: 8px;
  background: var(--accent-soft);
  color: var(--text);
  font-size: 0.8rem;
}
.c20-blocks {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin: 0;
  font-size: 0.75rem;
}
.c20-screen {
  min-height: 5rem;
  padding: 0.5rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  color: #111;
}
.c20-tries {
  display: grid;
  gap: 0.6rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.c20-try {
  padding: 0.5rem 0.6rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  font-size: 0.8rem;
}
.c20-step {
  color: var(--accent);
}
.c20-told {
  margin: 0.25rem 0 0;
  color: var(--muted);
}
.c20-lines,
.c20-issues {
  display: grid;
  gap: 0.15rem;
  margin: 0.35rem 0 0;
  padding: 0;
  list-style: none;
}
.c20-lines code {
  overflow-wrap: anywhere;
  font-size: 0.75rem;
}
.c20-issues li {
  color: var(--warn);
  overflow-wrap: anywhere;
}
.c20-fits {
  margin: 0.35rem 0 0;
  color: var(--accent);
  font-weight: 700;
}
.c20-hint {
  margin: 0;
  font-size: 0.82rem;
  color: var(--muted);
}
.c20-refusal {
  margin: 0;
  font-size: 0.82rem;
  color: var(--warn);
}
@media (max-width: 640px) {
  .c20-body {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
