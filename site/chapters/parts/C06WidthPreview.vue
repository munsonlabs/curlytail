<script setup>
import { computed, ref } from 'vue'
import { coreAt } from '../../solutions.js'
import { SIZES, widthToSize } from '@solutions/m06/packages/core/src/editing.js'
import { useWidth } from '@solutions/m06/packages/core/src/render/useWidth.js'
import { variantCard, variantKit, variantStory } from '../../demo/c06Kit.js'

/**
 * Chapter 6's preview: one card, drawn by milestone 6's solution in a box whose width you drag. The screen around it
 * never changes; the card's own width picks its variant, unless breaking news or a pin says otherwise.
 */
const { Widget } = coreAt(6)

const MIN = 200
const MAX = 600

const width = ref(360)
const breaking = ref(false)
const pin = ref('auto')
const active = ref('base')

const box = ref()
const measured = useWidth(box)
const size = computed(() => (measured.value == null ? undefined : widthToSize(measured.value)))

const story = computed(() => ({ ...variantStory, breaking: breaking.value }))
const pinned = computed(() => (pin.value === 'auto' ? undefined : pin.value))

/** Each size's band on the slider, as a share of its range. */
const bands = SIZES.map(({ size, min, max }) => {
  const from = Math.max(min, MIN)
  const to = Math.min(max ?? MAX, MAX)
  return { size, share: ((to - from) / (MAX - MIN)) * 100 }
})

/** A rule as one short line: `size narrow`, `if story.isBreaking`. */
const said = (when) =>
  Object.entries(when)
    .map(([key, value]) => `${key} ${Array.isArray(value) ? value.join(', ') : value}`)
    .join(' and ')
</script>

<template>
  <section class="c06">
    <header class="c06-head">
      <span class="c06-badge">Live</span>
      <strong>Try it: a card that knows its own width</strong>
      <span class="c06-hint">Drag the width. Then make it breaking news, or pin a variant.</span>
    </header>
    <div class="c06-controls">
      <label class="c06-slider">
        <span>The card’s width: <strong>{{ width }}px</strong></span>
        <input v-model.number="width" type="range" :min="MIN" :max="MAX" step="4" />
        <span class="c06-bands" aria-hidden="true">
          <span v-for="band in bands" :key="band.size" class="c06-band" :class="{ 'c06-band--on': band.size === size }" :style="{ width: `${band.share}%` }">
            {{ band.size }}
          </span>
        </span>
      </label>
      <div class="c06-toggles">
        <label class="c06-choice"><input v-model="breaking" type="checkbox" /> Breaking news</label>
        <label class="c06-choice">
          Pin
          <select v-model="pin" class="c06-select">
            <option value="auto">nothing: pick by the rules</option>
            <option value="base">base</option>
            <option v-for="variant in variantCard.variants" :key="variant.id" :value="variant.id">{{ variant.id }}</option>
          </select>
        </label>
      </div>
    </div>
    <div class="c06-body">
      <ol class="c06-variants">
        <li v-for="variant in variantCard.variants" :key="variant.id" class="c06-variant" :class="{ 'c06-variant--on': active === variant.id }">
          <code>{{ variant.id }}</code>
          <span>when {{ said(variant.when) }}</span>
        </li>
        <li class="c06-variant" :class="{ 'c06-variant--on': active === 'base' }">
          <code>base</code>
          <span>when nothing else applies</span>
        </li>
      </ol>
      <div class="c06-screen">
        <div class="c06-readout">
          Measured <strong>{{ measured == null ? '…' : `${Math.round(measured)}px` }}</strong>, so
          <strong>{{ size ?? '…' }}</strong>. Drawing <strong>{{ active }}</strong>.
        </div>
        <div ref="box" class="c06-box" :style="{ width: `${width}px` }">
          <component :is="Widget" :kit="variantKit" :definition="variantCard" :data="story" :variant="pinned" @variant="active = $event" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c06 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c06-head {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c06-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c06-hint {
  flex: 1;
  color: var(--muted);
  font-size: 0.85rem;
}
.c06-controls {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem 1rem 0;
  align-items: start;
}
.c06-slider {
  display: grid;
  gap: 0.35rem;
  font-size: 0.9rem;
}
.c06-slider input {
  width: 100%;
  accent-color: var(--accent);
}
.c06-bands {
  display: flex;
  font-family: var(--mono);
  font-size: 0.7rem;
}
.c06-band {
  padding: 0.15rem 0;
  text-align: center;
  color: var(--muted);
  border-top: 2px solid var(--border-strong);
}
.c06-band--on {
  color: var(--accent);
  border-top-color: var(--accent);
  font-weight: 700;
}
.c06-toggles {
  display: grid;
  gap: 0.45rem;
}
.c06-choice {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}
.c06-choice input {
  accent-color: var(--accent);
}
.c06-select {
  flex: 1;
  min-width: 0;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 0.2rem 0.4rem;
  font: inherit;
  font-size: 0.85rem;
}
.c06-body {
  display: grid;
  gap: 0.75rem;
  padding: 1rem;
}
.c06-variants {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
  gap: 0.4rem;
}
.c06-variant {
  display: grid;
  gap: 0.15rem;
  padding: 0.45rem 0.7rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 0.78rem;
  color: var(--muted);
}
.c06-variant code {
  background: none;
  padding: 0;
  font-weight: 600;
  color: var(--text);
}
.c06-variant--on {
  border-color: var(--good);
  background: linear-gradient(180deg, var(--good-soft), transparent 140%), var(--surface);
}
.c06-screen {
  min-width: 0;
  padding: 0.75rem;
  border-radius: var(--radius);
  background: var(--surface-3);
  overflow: hidden;
}
.c06-readout {
  margin-bottom: 0.6rem;
  font-size: 0.82rem;
  color: var(--muted);
}
.c06-readout strong {
  color: var(--text);
}
.c06-box {
  box-sizing: content-box;
  max-width: calc(100% - 28px);
  padding: 14px;
  border-radius: 18px;
  background: var(--phone-bg);
  color: var(--phone-text);
  font-size: 15px;
  line-height: 1.45;
  box-shadow: 0 12px 30px -18px rgba(0, 0, 0, 0.5);
}
.c06-box :deep(.w-text--title) {
  font-size: 1.1rem;
  line-height: 1.25;
}
@media (max-width: 860px) {
  .c06-controls {
    grid-template-columns: 1fr;
  }
}
</style>
