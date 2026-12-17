<script setup>
import { computed, ref } from 'vue'
import { placeItems } from '@solutions/m17/packages/core/src/layouts/place.js'
import { resolveLayout } from '@solutions/m17/packages/core/src/layouts/resolve.js'
import { atBreakpoint, SCREENS } from '@solutions/m17/packages/core/src/layouts/screens.js'

/**
 * Chapter 17's live part: milestone 17's placeItems and resolveLayout on a front page of made-up items, drawn as
 * boxes on 12 columns. Pick a screen, sign in, or make videos full width, and watch where each item lands.
 */
const COLUMNS = 12

const items = [
  { id: 'lead', kind: 'story', title: 'Rail strike called off' },
  { id: 'clip', kind: 'video', title: 'The final, in 90 seconds' },
  { id: 'budget', kind: 'story', title: 'Budget: what changes' },
  { id: 'weather', kind: 'story', title: 'A wet weekend' },
  { id: 'offer', kind: 'ad', title: 'Half price, this week' },
  { id: 'recipe', kind: 'story', title: 'Five-minute soup' },
  { id: 'goal', kind: 'video', title: 'Goal of the month' },
  { id: 'books', kind: 'story', title: 'Books for the summer' },
  { id: 'tides', kind: 'story', title: 'Tide tables' },
]

const widgets = [
  { id: 'video-card', match: [{ path: 'kind', op: 'equals', value: 'video' }] },
  { id: 'ad-card', match: [{ path: 'kind', op: 'equals', value: 'ad' }] },
  { id: 'story-card', match: [{ path: 'kind', op: 'equals', value: 'story' }] },
]

const front = {
  id: 'front',
  sections: [
    {
      id: 'top',
      slots: [
        { id: 'top-story', span: { sm: 12, lg: 8 }, fill: { where: [{ path: 'kind', op: 'equals', value: 'story' }] } },
        { id: 'also', span: { sm: 12, md: 6, lg: 4 }, fill: { take: 2, widgets: [{ widget: 'story-card' }] } },
        { id: 'advert', span: { sm: 12, md: 6, lg: 12 }, pin: 'offer' },
      ],
    },
    { id: 'more', repeat: true, slots: [{ id: 'row', span: { sm: 12, md: 6, lg: 4 }, fill: { where: [{ path: 'kind', op: 'in', value: ['story', 'video'] }] } }] },
  ],
  variants: [{ id: 'signed-in', when: { if: 'user.signedIn' }, overrides: { advert: { hidden: true } }, order: ['also', 'top-story'] }],
}

const screen = ref('desktop')
const signedIn = ref(false)
const fullVideos = ref(false)

const breakpoint = computed(() => SCREENS.find((each) => each.id === screen.value).breakpoint)
const context = computed(() => ({ user: { signedIn: signedIn.value } }))
const read = (path) => path.split('.').reduce((value, key) => value?.[key], context.value)

const resolved = computed(() => resolveLayout({ ...front, ...(fullVideos.value && { widths: { 'video-card': 'full' } }) }, read))
const placed = computed(() => placeItems(resolved.value.layout, items, { definitions: widgets }))
const unplaced = computed(() => items.filter((item) => !placed.value.some((placement) => placement.items.includes(item))))

const spanOf = (placement) => (placement.full ? COLUMNS : atBreakpoint(placement.slot.span, breakpoint.value, COLUMNS))
const labelOf = (placement) => [placement.slot.id, placement.pass !== undefined && `pass ${placement.pass}`, placement.full && 'full'].filter(Boolean).join(' · ')
</script>

<template>
  <section class="c17">
    <header class="c17-head">
      <span class="c17-badge">Live</span>
      <strong>One layout, every item placed once</strong>
      <div class="c17-controls">
        <div class="c17-screens" role="group" aria-label="Screen">
          <button
            v-for="each in SCREENS"
            :key="each.id"
            type="button"
            class="c17-screen"
            :class="{ 'is-on': screen === each.id }"
            :aria-pressed="screen === each.id"
            @click="screen = each.id"
          >
            {{ each.label }} <code>{{ each.breakpoint }}</code>
          </button>
        </div>
        <label class="c17-check"><input v-model="signedIn" type="checkbox" /> <code>user.signedIn</code></label>
        <label class="c17-check"><input v-model="fullVideos" type="checkbox" /> <code>widths: video-card full</code></label>
      </div>
    </header>
    <div class="c17-body">
      <p class="c17-hint">
        Variant <code>{{ resolved.variant }}</code> at <code>{{ breakpoint }}</code>: {{ placed.length }} cells on {{ COLUMNS }} columns.
      </p>
      <div class="c17-grid">
        <div v-for="(placement, at) in placed" :key="at" class="c17-cell" :class="{ 'is-full': placement.full }" :style="{ gridColumn: `span ${spanOf(placement)}` }">
          <span class="c17-slot">{{ labelOf(placement) }}</span>
          <span v-for="item in placement.items" :key="item.id" class="c17-item" :class="`c17-item--${item.kind}`">{{ item.title }}</span>
        </div>
      </div>
      <p v-if="unplaced.length" class="c17-hint">
        Left over: <span v-for="item in unplaced" :key="item.id" class="c17-item" :class="`c17-item--${item.kind}`">{{ item.title }}</span>
      </p>
    </div>
  </section>
</template>

<style scoped>
.c17 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c17-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c17-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c17-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  margin-left: auto;
  font-size: 0.8rem;
}
.c17-screens {
  display: flex;
  gap: 0.25rem;
}
.c17-screen {
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text);
  border-radius: 8px;
  padding: 0.2rem 0.55rem;
  font-size: 0.78rem;
}
.c17-screen.is-on {
  background: var(--accent-soft);
  border-color: var(--accent);
}
.c17-check {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}
.c17-body {
  padding: 1rem;
}
.c17-hint {
  margin: 0 0 0.75rem;
  font-size: 0.82rem;
  color: var(--muted);
}
.c17-hint:last-child {
  margin: 0.75rem 0 0;
}
.c17-grid {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 0.5rem;
}
.c17-cell {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  min-width: 0;
  padding: 0.5rem 0.6rem;
  border: 1px dashed var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
}
.c17-cell.is-full {
  border-style: solid;
  border-color: var(--accent);
}
.c17-slot {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--muted);
}
.c17-item {
  display: inline-block;
  margin-right: 0.3rem;
  padding: 0.25rem 0.45rem;
  border-radius: 6px;
  font-size: 0.78rem;
  overflow-wrap: anywhere;
  background: var(--surface-2);
}
.c17-item--video {
  background: var(--accent-soft);
}
.c17-item--ad {
  outline: 1px solid var(--warn);
}
</style>
