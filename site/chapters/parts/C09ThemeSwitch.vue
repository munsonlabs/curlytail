<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { coreAt } from '../../solutions.js'
import { resolveScheme, themeForScheme, tokenVars } from '@solutions/m09/packages/core/src/editing.js'
import PhoneFrame from '../../components/PhoneFrame.vue'

/**
 * Chapter 9's preview: one widget drawn by milestone 9's `<Widget>`, with a theme and a scheme to pick and the
 * definition's `vars` to edit, and the layers that end up on its root, in the order they're laid over each other.
 */
const props = defineProps({
  kit: { type: Object, required: true },
  definition: { type: Object, required: true },
  data: { type: Object, required: true },
})

const Widget = coreAt(9).Widget
const SCHEMES = ['auto', 'light', 'dark']

const theme = ref(props.kit.themes[0].id)
const scheme = ref('auto')

const pretty = (value) => JSON.stringify(value, null, 2)
const varsText = ref(pretty(props.definition.vars ?? {}))
const vars = ref(props.definition.vars ?? {})
const notJson = ref('')
watch(varsText, (now) => {
  try {
    const read = JSON.parse(now)
    vars.value = read && typeof read === 'object' && !Array.isArray(read) ? read : {}
    notJson.value = ''
  } catch (error) {
    notJson.value = error.message
  }
})

const drawn = computed(() => ({ ...props.definition, vars: vars.value }))

// The device's scheme, as the widget reads it, so the readout below says what it draws.
const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : undefined
const device = ref(media?.matches ? 'dark' : 'light')
const followDevice = (event) => (device.value = event.matches ? 'dark' : 'light')
media?.addEventListener('change', followDevice)
onBeforeUnmount(() => media?.removeEventListener('change', followDevice))

const resolvedScheme = computed(() => resolveScheme(scheme.value, device.value))
const drawnTheme = computed(() => themeForScheme(props.kit, theme.value, resolvedScheme.value))

/** What's set on the root, layer by layer, each name crossed out when a later layer sets it again. */
const layers = computed(() => {
  const given = [
    { label: 'The kit’s own tokens’ defaults', values: tokenVars(Object.fromEntries(props.kit.tokens.map((token) => [token.name, token.default]))) },
    { label: `The theme, ${drawnTheme.value.label ?? drawnTheme.value.id}`, values: tokenVars(drawnTheme.value.values) },
    { label: 'The widget’s vars', values: tokenVars(vars.value) },
  ]
  return given.map((layer, at) => ({
    ...layer,
    rows: Object.entries(layer.values).map(([name, value]) => ({
      name,
      value,
      covered: given.slice(at + 1).some((later) => Object.hasOwn(later.values, name)),
    })),
  }))
})

const reset = () => {
  theme.value = props.kit.themes[0].id
  scheme.value = 'auto'
  varsText.value = pretty(props.definition.vars ?? {})
}
</script>

<template>
  <section class="c09-switch">
    <header class="c09-switch-head">
      <span class="c09-switch-badge">Live</span>
      <strong>Try it: themes, schemes and vars</strong>
      <span class="c09-switch-hint">Pick a theme and a scheme, then set a token in the widget’s vars: “accent”, “card-radius”.</span>
      <button class="c09-switch-reset" type="button" @click="reset">Reset</button>
    </header>
    <div class="c09-switch-body">
      <div class="c09-switch-controls">
        <label class="c09-switch-field">
          <span class="c09-switch-label">theme</span>
          <select v-model="theme" class="c09-switch-select">
            <option v-for="option in kit.themes" :key="option.id" :value="option.id">{{ option.label ?? option.id }}</option>
          </select>
        </label>
        <div class="c09-switch-field">
          <span class="c09-switch-label">scheme</span>
          <div class="c09-switch-schemes" role="radiogroup" aria-label="Scheme">
            <button
              v-for="option in SCHEMES"
              :key="option"
              type="button"
              role="radio"
              class="c09-switch-scheme"
              :class="{ 'c09-switch-scheme--on': scheme === option }"
              :aria-checked="scheme === option"
              @click="scheme = option"
            >
              {{ option }}
            </button>
          </div>
        </div>
        <label class="c09-switch-field">
          <span class="c09-switch-label">the definition’s vars</span>
          <textarea v-model="varsText" class="c09-switch-text" spellcheck="false" />
        </label>
        <p v-if="notJson" class="c09-switch-notjson">Not JSON yet: {{ notJson }}. The widget keeps the last that was.</p>
        <p class="c09-switch-drawn">
          Drawn <strong>{{ resolvedScheme }}</strong>, so with <code>{{ drawnTheme.id }}</code>
          <template v-if="drawnTheme.id !== theme">, the partner of <code>{{ theme }}</code></template>.
        </p>
        <div class="c09-switch-layers">
          <div v-for="layer in layers" :key="layer.label" class="c09-switch-layer">
            <span class="c09-switch-layer-label">{{ layer.label }}</span>
            <span v-if="!layer.rows.length" class="c09-switch-none">nothing</span>
            <code v-for="row in layer.rows" :key="row.name" class="c09-switch-var" :class="{ 'c09-switch-var--covered': row.covered }">
              {{ row.name }}: {{ row.value }}
            </code>
          </div>
        </div>
      </div>
      <div class="c09-switch-preview">
        <PhoneFrame :label="`${drawnTheme.label ?? drawnTheme.id}, ${resolvedScheme}`">
          <component :is="Widget" :kit="kit" :definition="drawn" :data="data" :theme="theme" :scheme="scheme" />
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c09-switch {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c09-switch-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c09-switch-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c09-switch-hint {
  flex: 1;
  color: var(--muted);
  font-size: 0.85rem;
}
.c09-switch-reset {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 8px;
  padding: 0.2rem 0.65rem;
  font-size: 0.8rem;
}
.c09-switch-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
}
.c09-switch-controls {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}
.c09-switch-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.c09-switch-label {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--muted);
}
.c09-switch-select {
  padding: 0.35rem 0.6rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font: inherit;
  font-size: 0.88rem;
}
.c09-switch-schemes {
  display: flex;
  gap: 0.3rem;
}
.c09-switch-scheme {
  border: 1px solid transparent;
  background: none;
  padding: 0.25rem 0.75rem;
  border-radius: 8px;
  font-size: 0.82rem;
  color: var(--muted);
}
.c09-switch-scheme--on {
  background: var(--surface-3);
  border-color: var(--border);
  color: var(--text);
}
.c09-switch-text {
  width: 100%;
  min-height: 96px;
  resize: vertical;
  padding: 0.65rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 0.82rem;
  line-height: 1.6;
}
.c09-switch-text:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.c09-switch-notjson {
  margin: 0;
  font-size: 0.8rem;
  color: var(--warn);
}
.c09-switch-drawn {
  margin: 0;
  font-size: 0.88rem;
}
.c09-switch-layers {
  display: grid;
  gap: 0.5rem;
}
.c09-switch-layer {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem;
  padding: 0.5rem 0.65rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
}
.c09-switch-layer-label {
  width: 100%;
  font-size: 0.75rem;
  color: var(--muted);
}
.c09-switch-none {
  font-size: 0.8rem;
  color: var(--faint);
}
.c09-switch-var {
  font-size: 0.74rem;
}
.c09-switch-var--covered {
  text-decoration: line-through;
  opacity: 0.55;
}
.c09-switch-preview {
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.c09-switch-preview :deep(.w-root) {
  padding: 14px;
  border-radius: 20px;
  transition: background 0.2s;
}
@media (max-width: 860px) {
  .c09-switch-body {
    grid-template-columns: 1fr;
  }
}
</style>
