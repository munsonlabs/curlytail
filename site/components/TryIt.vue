<script setup>
import { computed, onErrorCaptured, ref, watch } from 'vue'
import { coreAt } from '../solutions.js'
import PhoneFrame from './PhoneFrame.vue'

/**
 * Edit a widget's JSON, and its data, and see it drawn as you type, by the milestone's own solution: what you're about
 * to build, running. `kit` (milestone 3 on) draws it with a kit's sources reading `data`; before that, `data` is what
 * paths read, by source (`{ story: {...} }`).
 */
const props = defineProps({
  milestone: { type: Number, required: true },
  definition: { type: Object, required: true },
  data: { type: Object, default: undefined },
  kit: { type: Object, default: undefined },
  title: { type: String, default: 'Try it' },
  hint: { type: String, default: '' },
})

const Widget = computed(() => coreAt(props.milestone).Widget)

const pretty = (value) => JSON.stringify(value, null, 2)
const tabs = computed(() => (props.data === undefined ? ['widget'] : ['widget', 'data']))
const tab = ref('widget')
const texts = ref({ widget: pretty(props.definition), data: pretty(props.data ?? {}) })

/** Each tab's text read as JSON: the last that parsed keeps drawing while the text in hand doesn't. */
const parsed = ref({ widget: props.definition, data: props.data ?? {} })
const problems = ref({})
watch(
  texts,
  (now) => {
    for (const key of Object.keys(now)) {
      try {
        parsed.value[key] = JSON.parse(now[key])
        delete problems.value[key]
      } catch (error) {
        problems.value[key] = error.message.replace(/^JSON\.parse: /, '')
      }
    }
    failed.value = ''
  },
  { deep: true },
)

const failed = ref('')
onErrorCaptured((error) => {
  failed.value = error.message
  return false
})

const drawn = computed(() => {
  const definition = parsed.value.widget
  if (props.milestone >= 3) return { kit: props.kit, definition, data: parsed.value.data }
  if (props.milestone === 2) return { definition, values: parsed.value.data }
  return { definition }
})

const reset = () => (texts.value = { widget: pretty(props.definition), data: pretty(props.data ?? {}) })
</script>

<template>
  <section class="try">
    <header class="try-head">
      <span class="try-badge">Live</span>
      <strong>{{ title }}</strong>
      <span class="try-hint">{{ hint }}</span>
      <button class="try-reset" type="button" @click="reset">Reset</button>
    </header>
    <div class="try-body">
      <div class="try-editor">
        <div class="try-tabs" role="tablist">
          <button
            v-for="name in tabs"
            :key="name"
            type="button"
            role="tab"
            class="try-tab"
            :class="{ 'try-tab--on': tab === name }"
            :aria-selected="tab === name"
            @click="tab = name"
          >
            {{ name === 'widget' ? 'Widget JSON' : 'Data' }}
            <span v-if="problems[name]" class="try-tab-error" title="Not JSON yet">●</span>
          </button>
        </div>
        <textarea v-model="texts[tab]" class="try-text" spellcheck="false" :aria-label="tab === 'widget' ? 'Widget JSON' : 'Data'" />
        <p v-if="problems[tab]" class="try-problem">Not JSON yet: {{ problems[tab] }}. The preview keeps the last that was.</p>
      </div>
      <div class="try-preview">
        <PhoneFrame label="What the reader sees">
          <p v-if="failed" class="try-failed">It couldn’t draw: {{ failed }}</p>
          <component :is="Widget" v-else v-bind="drawn" />
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.try {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.try-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.try-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.try-hint {
  flex: 1;
  color: var(--muted);
  font-size: 0.85rem;
}
.try-reset {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 8px;
  padding: 0.2rem 0.65rem;
  font-size: 0.8rem;
}
.try-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
}
.try-tabs {
  display: flex;
  gap: 0.3rem;
  margin-bottom: 0.5rem;
}
.try-tab {
  border: 1px solid transparent;
  background: none;
  padding: 0.25rem 0.7rem;
  border-radius: 8px;
  font-size: 0.82rem;
  color: var(--muted);
}
.try-tab--on {
  background: var(--surface-3);
  border-color: var(--border);
  color: var(--text);
}
.try-tab-error {
  color: var(--warn);
  margin-left: 0.25rem;
}
.try-text {
  width: 100%;
  min-height: 320px;
  resize: vertical;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 0.82rem;
  line-height: 1.6;
  tab-size: 2;
}
.try-text:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.try-problem {
  margin: 0.5rem 0 0;
  font-size: 0.8rem;
  color: var(--warn);
}
.try-preview {
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.try-failed {
  color: #b91c1c;
  font-size: 0.85rem;
}
@media (max-width: 860px) {
  .try-body {
    grid-template-columns: 1fr;
  }
}
</style>
