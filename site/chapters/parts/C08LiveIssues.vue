<script setup>
import { computed, onErrorCaptured, ref, watch } from 'vue'
import { coreAt } from '../../solutions.js'
import { hasErrors, validateDefinition } from '@solutions/m08/packages/core/src/editing.js'
import PhoneFrame from '../../components/PhoneFrame.vue'

/**
 * Chapter 8's preview: a widget's JSON, checked by milestone 8's `validateDefinition` as you type, its issues listed
 * beside the widget, which `<Widget>` still draws. `mistakes` are `{ label, change(definition) }`, each a button.
 */
const props = defineProps({
  kit: { type: Object, required: true },
  definition: { type: Object, required: true },
  data: { type: Object, required: true },
  mistakes: { type: Array, default: () => [] },
})

const Widget = coreAt(8).Widget

const pretty = (value) => JSON.stringify(value, null, 2)
const text = ref(pretty(props.definition))
const parsed = ref(props.definition)
const notJson = ref('')
const failed = ref('')

watch(text, (now) => {
  try {
    parsed.value = JSON.parse(now)
    notJson.value = ''
  } catch (error) {
    notJson.value = error.message
  }
  failed.value = ''
})

onErrorCaptured((error) => {
  failed.value = error.message
  return false
})

/** The issues, or one sentence when the JSON isn't even shaped like a widget (no root to walk). */
const issues = computed(() => {
  try {
    return validateDefinition(props.kit, parsed.value)
  } catch {
    return [{ message: 'A widget is an object with a "root" node to check' }]
  }
})
const errorCount = computed(() => issues.value.filter((issue) => issue.severity !== 'warning').length)
const warningCount = computed(() => issues.value.length - errorCount.value)
const verdict = computed(() => {
  if (!issues.value.length) return 'No issues: it draws as written.'
  if (hasErrors(issues.value)) return 'hasErrors: an editor wouldn’t publish this, and a loader wouldn’t load it.'
  return 'Only warnings: it can be published, and draws as written.'
})

const where = (issue) => [issue.variant && `variant ${issue.variant}`, issue.nodeId && `#${issue.nodeId}`].filter(Boolean).join(' · ')

function tryMistake(mistake) {
  const definition = JSON.parse(pretty(props.definition))
  mistake.change(definition)
  text.value = pretty(definition)
}
const reset = () => (text.value = pretty(props.definition))
</script>

<template>
  <section class="c08-live">
    <header class="c08-live-head">
      <span class="c08-live-badge">Live</span>
      <strong>Try it: issues as you type</strong>
      <span class="c08-live-hint">Edit the JSON, or make one of the mistakes below.</span>
      <button class="c08-live-reset" type="button" @click="reset">Reset</button>
    </header>
    <div class="c08-live-mistakes">
      <button v-for="mistake in mistakes" :key="mistake.label" type="button" class="c08-live-mistake" @click="tryMistake(mistake)">
        {{ mistake.label }}
      </button>
    </div>
    <div class="c08-live-body">
      <div class="c08-live-editor">
        <textarea v-model="text" class="c08-live-text" spellcheck="false" aria-label="Widget JSON" />
        <p v-if="notJson" class="c08-live-notjson">Not JSON yet: {{ notJson }}. The rest keeps the last that was.</p>
        <div class="c08-live-issues" aria-live="polite">
          <p class="c08-live-verdict" :class="{ 'c08-live-verdict--bad': hasErrors(issues), 'c08-live-verdict--good': !issues.length }">
            <span v-if="issues.length">{{ errorCount }} error{{ errorCount === 1 ? '' : 's' }}, {{ warningCount }} warning{{ warningCount === 1 ? '' : 's' }}.</span>
            {{ verdict }}
          </p>
          <ul v-if="issues.length" class="c08-live-list">
            <li v-for="(issue, at) in issues" :key="at" class="c08-live-issue" :class="`c08-live-issue--${issue.severity ?? 'error'}`">
              <span class="c08-live-kind">{{ issue.severity ?? 'error' }}</span>
              <span class="c08-live-message">{{ issue.message }}</span>
              <code v-if="where(issue)" class="c08-live-where">{{ where(issue) }}</code>
            </li>
          </ul>
        </div>
      </div>
      <div class="c08-live-preview">
        <PhoneFrame label="Still drawn">
          <p v-if="failed" class="c08-live-failed">It couldn’t draw: {{ failed }}</p>
          <component :is="Widget" v-else :kit="kit" :definition="parsed" :data="data" />
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c08-live {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c08-live-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c08-live-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c08-live-hint {
  flex: 1;
  color: var(--muted);
  font-size: 0.85rem;
}
.c08-live-reset,
.c08-live-mistake {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: 8px;
  padding: 0.2rem 0.65rem;
  font-size: 0.8rem;
}
.c08-live-mistake:hover,
.c08-live-reset:hover {
  border-color: var(--border-strong);
}
.c08-live-mistakes {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  padding: 0.75rem 1rem 0;
}
.c08-live-body {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  gap: 1rem;
  padding: 1rem;
}
.c08-live-text {
  width: 100%;
  min-height: 300px;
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
.c08-live-text:focus {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.c08-live-notjson {
  margin: 0.5rem 0 0;
  font-size: 0.8rem;
  color: var(--warn);
}
.c08-live-issues {
  margin-top: 0.75rem;
}
.c08-live-verdict {
  margin: 0 0 0.5rem;
  font-size: 0.85rem;
  color: var(--warn);
}
.c08-live-verdict--bad {
  color: #ef4444;
}
.c08-live-verdict--good {
  color: var(--good);
}
.c08-live-list {
  display: grid;
  gap: 0.35rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.c08-live-issue {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem;
  padding: 0.45rem 0.65rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 0.84rem;
}
.c08-live-issue--warning {
  background: var(--warn-soft);
}
.c08-live-kind {
  font-size: 0.68rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #ef4444;
}
.c08-live-issue--warning .c08-live-kind {
  color: var(--warn);
}
.c08-live-message {
  flex: 1;
}
.c08-live-where {
  font-size: 0.75rem;
}
.c08-live-preview {
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.c08-live-failed {
  color: #b91c1c;
  font-size: 0.85rem;
}
@media (max-width: 860px) {
  .c08-live-body {
    grid-template-columns: 1fr;
  }
}
</style>
