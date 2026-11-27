<script setup>
import { computed, ref } from 'vue'
import { coreAt } from '../../solutions.js'
import { matchDefinition } from '@solutions/m05/packages/core/src/editing.js'
import { matchItems, matchKit, matchWidgets } from '../../demo/c05Kit.js'
import PhoneFrame from '../../components/PhoneFrame.vue'

/**
 * Chapter 5's preview: one `<Widget :definitions>`, drawn by milestone 5's solution, and items of each kind. It shows
 * which widgets' `match` holds for the item, which one is drawn (the first), and the fallback when none is.
 */
const { Widget } = coreAt(5)

const itemAt = ref(0)
const storyCardFirst = ref(false)

const item = computed(() => matchItems[itemAt.value].item)
const widgets = computed(() => (storyCardFirst.value ? [matchWidgets[2], matchWidgets[0], matchWidgets[1]] : matchWidgets))
const picked = computed(() => matchDefinition(item.value, widgets.value)?.id)
const holds = (widget) => !!matchDefinition(item.value, [widget])

/** A test as one short line: `type equals "article"`. */
const said = (test) => `${test.path} ${test.op}${test.value === undefined ? '' : ` ${JSON.stringify(test.value)}`}`
</script>

<template>
  <section class="c05">
    <header class="c05-head">
      <span class="c05-badge">Live</span>
      <strong>Try it: which widget draws which item</strong>
      <span class="c05-hint">Pick an item. Then try the story card first, and watch breaking news lose its own card.</span>
    </header>
    <div class="c05-body">
      <div class="c05-side">
        <div class="c05-items" role="radiogroup" aria-label="The item">
          <button
            v-for="(choice, at) in matchItems"
            :key="choice.label"
            type="button"
            role="radio"
            class="c05-item"
            :class="{ 'c05-item--on': itemAt === at }"
            :aria-checked="itemAt === at"
            @click="itemAt = at"
          >
            {{ choice.label }}
          </button>
        </div>
        <ol class="c05-widgets">
          <li
            v-for="widget in widgets"
            :key="widget.id"
            class="c05-widget"
            :class="{ 'c05-widget--holds': holds(widget), 'c05-widget--picked': picked === widget.id }"
          >
            <div class="c05-widget-head">
              <code>{{ widget.id }}</code>
              <span class="c05-verdict">{{ picked === widget.id ? 'drawn' : holds(widget) ? 'matches, but later' : 'no match' }}</span>
            </div>
            <ul class="c05-tests">
              <li v-for="(test, at) in widget.match" :key="at">{{ said(test) }}</li>
            </ul>
          </li>
        </ol>
        <label class="c05-order"><input v-model="storyCardFirst" type="checkbox" /> Try the story card first</label>
        <pre class="c05-data">{{ JSON.stringify({ ...item, image: item.image ? '(a picture)' : undefined }, null, 2) }}</pre>
      </div>
      <div class="c05-phone">
        <PhoneFrame label="What the reader sees">
          <component :is="Widget" :kit="matchKit" :definitions="widgets" :data="item">
            <template #fallback="{ data }">
              <p class="c05-fallback">No widget takes a {{ data.type }}. This is the app’s own fallback slot.</p>
            </template>
          </component>
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c05 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c05-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c05-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c05-hint {
  flex: 1;
  color: var(--muted);
  font-size: 0.85rem;
}
.c05-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
}
.c05-side {
  display: grid;
  gap: 0.75rem;
  align-content: start;
}
.c05-items {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}
.c05-item {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  border-radius: 999px;
  padding: 0.25rem 0.75rem;
  font-size: 0.82rem;
}
.c05-item--on {
  color: var(--text);
  border-color: var(--accent);
  background: var(--accent-soft);
}
.c05-widgets {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.4rem;
}
.c05-widget {
  padding: 0.5rem 0.75rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  opacity: 0.7;
}
.c05-widget--holds {
  opacity: 1;
}
.c05-widget--picked {
  border-color: var(--good);
  background: linear-gradient(180deg, var(--good-soft), transparent 140%), var(--surface);
}
.c05-widget-head {
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  align-items: center;
}
.c05-widget-head code {
  background: none;
  padding: 0;
  font-weight: 600;
}
.c05-verdict {
  font-size: 0.75rem;
  color: var(--muted);
}
.c05-widget--picked .c05-verdict {
  color: var(--good);
  font-weight: 700;
}
.c05-tests {
  margin: 0.3rem 0 0;
  padding-left: 1rem;
  font-family: var(--mono);
  font-size: 0.75rem;
  color: var(--muted);
}
.c05-order {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}
.c05-order input {
  accent-color: var(--accent);
}
.c05-data {
  margin: 0;
  padding: 0.6rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 0.75rem;
  line-height: 1.5;
  overflow-x: auto;
}
.c05-phone {
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.c05-fallback {
  margin: 0;
  padding: 0.9rem;
  border: 1px dashed #d4d4d8;
  border-radius: 12px;
  color: #71717a;
  font-size: 0.85rem;
}
@media (max-width: 860px) {
  .c05-body {
    grid-template-columns: 1fr;
  }
}
</style>
