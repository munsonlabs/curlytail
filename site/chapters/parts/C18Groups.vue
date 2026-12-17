<script setup>
import { computed, defineComponent, ref } from 'vue'
import { createKit, darkTheme, lightTheme, Widget } from '@solutions/m18/packages/core/src/index.js'

/**
 * Chapter 18's live part: one story card drawn by milestone 18's `<Widget>`, its variants in three groups (its size,
 * its look, and the scheme), each picking its own. Change the width, the story or the scheme and watch the groups
 * combine; add a block that throws and watch it stop only itself.
 */
const failure = ref('')

const Poll = defineComponent({
  name: 'C18Poll',
  setup() {
    throw new Error('votes is not iterable')
  },
})

const kit = createKit({
  themes: [lightTheme, darkTheme],
  sources: [{ id: 'story', fields: { title: { type: 'string' }, summary: { type: 'string' }, isBreaking: { type: 'boolean' } }, setup: ({ data }) => data.value }],
  blocks: [{ type: 'Poll', props: {}, component: Poll }],
  track: (event) => {
    if (event.type === 'error') failure.value = `"${event.node}" couldn’t draw: ${event.error.message}`
  },
})

const WIDTHS = [240, 380, 560]
const width = ref(380)
const breaking = ref(false)
const scheme = ref('light')
const withPoll = ref(false)
const active = ref('base')

const story = computed(() => ({
  title: breaking.value ? 'Rail strike called off at the last minute' : 'A wet weekend ahead',
  summary: breaking.value ? 'Unions accepted a late offer overnight.' : 'Bring a coat: rain from Friday to Sunday.',
  isBreaking: breaking.value,
}))

const definition = computed(() => ({
  id: 'story-card',
  root: {
    id: 'card',
    type: 'Card',
    children: [
      { id: 'kicker', type: 'Text', props: { text: 'Weather', variant: 'caption' } },
      { id: 'title', type: 'Text', props: { variant: 'title' }, bind: { text: 'story.title' } },
      { id: 'summary', type: 'Text', bind: { text: 'story.summary' } },
      ...(withPoll.value ? [{ id: 'poll', type: 'Poll' }] : []),
      { id: 'more', type: 'Button', props: { label: 'Read more' } },
    ],
  },
  variants: [
    { id: 'compact', group: 'size', when: { size: ['narrow'] }, overrides: { summary: { hidden: true }, title: { props: { variant: 'body' } } } },
    { id: 'breaking', group: 'look', when: { if: 'story.isBreaking' }, overrides: { kicker: { props: { text: 'Breaking' }, style: { color: 'crimson', 'font-weight': '700' } } } },
    { id: 'breaking-dark', group: 'night', when: { scheme: 'dark', if: 'story.isBreaking' }, overrides: { kicker: { style: { color: '#fb7185' } } } },
  ],
}))

const groups = computed(() => {
  const drawn = active.value.split(' ')
  const names = [...new Set(definition.value.variants.map((variant) => variant.group))]
  return names.map((group) => ({
    group,
    variants: definition.value.variants.filter((variant) => variant.group === group).map((variant) => ({ id: variant.id, on: drawn.includes(variant.id) })),
  }))
})

const togglePoll = () => {
  withPoll.value = !withPoll.value
  failure.value = ''
}
</script>

<template>
  <section class="c18">
    <header class="c18-head">
      <span class="c18-badge">Live</span>
      <strong>Three groups, one card</strong>
      <div class="c18-controls">
        <div class="c18-buttons" role="group" aria-label="Width">
          <button v-for="each in WIDTHS" :key="each" type="button" class="c18-button" :class="{ 'is-on': width === each }" :aria-pressed="width === each" @click="width = each">
            {{ each }}px
          </button>
        </div>
        <label class="c18-check"><input v-model="breaking" type="checkbox" /> <code>story.isBreaking</code></label>
        <label class="c18-check"><input type="checkbox" :checked="scheme === 'dark'" @change="scheme = $event.target.checked ? 'dark' : 'light'" /> dark</label>
        <button type="button" class="c18-button" :class="{ 'is-on': withPoll }" :aria-pressed="withPoll" @click="togglePoll">A block that throws</button>
      </div>
    </header>
    <div class="c18-body">
      <div class="c18-stage" :class="{ 'is-dark': scheme === 'dark' }">
        <div class="c18-frame" :style="{ width: `${width}px` }">
          <Widget :kit="kit" :definition="definition" :data="story" :scheme="scheme" @variant="active = $event" />
        </div>
      </div>
      <div class="c18-side">
        <p class="c18-hint">
          <code>data-variant="{{ active }}"</code>
        </p>
        <ul class="c18-groups">
          <li v-for="each in groups" :key="each.group">
            <span class="c18-group">{{ each.group }}</span>
            <span v-for="variant in each.variants" :key="variant.id" class="c18-variant" :class="{ 'is-on': variant.on }">{{ variant.id }}</span>
          </li>
        </ul>
        <p v-if="withPoll && failure" class="c18-failure">Told to the track: {{ failure }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c18 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c18-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c18-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c18-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin-left: auto;
  font-size: 0.8rem;
}
.c18-buttons {
  display: flex;
  gap: 0.25rem;
}
.c18-button {
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  border-radius: 8px;
  padding: 0.2rem 0.55rem;
  font-size: 0.78rem;
}
.c18-button.is-on {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c18-check {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.c18-body {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  padding: 1rem;
}
.c18-stage {
  flex: 1 1 320px;
  min-width: 0;
  overflow-x: auto;
  padding: 1rem;
  border-radius: var(--radius-sm);
  background: #fafafa;
}
.c18-stage.is-dark {
  background: #09090b;
}
.c18-frame {
  max-width: 100%;
  margin: 0 auto;
  transition: width 0.2s;
}
.c18-side {
  flex: 0 1 240px;
  min-width: 0;
}
.c18-hint {
  margin: 0 0 0.6rem;
  font-size: 0.82rem;
  overflow-wrap: anywhere;
}
.c18-groups {
  display: grid;
  gap: 0.4rem;
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.8rem;
}
.c18-group {
  display: inline-block;
  min-width: 3.5rem;
  color: var(--muted);
  font-weight: 700;
}
.c18-variant {
  display: inline-block;
  margin-right: 0.3rem;
  padding: 0.1rem 0.45rem;
  border-radius: 6px;
  background: var(--surface-2);
  color: var(--muted);
}
.c18-variant.is-on {
  background: var(--accent-soft);
  color: var(--text);
  outline: 1px solid var(--accent);
}
.c18-failure {
  margin: 0.75rem 0 0;
  font-size: 0.8rem;
  color: var(--warn);
}
</style>
