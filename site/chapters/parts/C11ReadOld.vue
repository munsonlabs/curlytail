<script setup>
import { computed, onErrorCaptured, ref, watch } from 'vue'
import { Widget } from '@solutions/m11/packages/core/src/index.js'
import { oldWidget, readPublished, story, versionsKit } from '../../demo/c11Versions.js'
import PhoneFrame from '../../components/PhoneFrame.vue'

/**
 * Chapter 11's live demo: a widget published before its kit's Sticker renamed `text` to `label`, beside what
 * `readDefinition` makes of it, and drawn by `<Widget>`, which reads it the same way.
 */
const pretty = (value) => JSON.stringify(value, null, 2)
const text = ref(pretty(oldWidget))
const published = ref(oldWidget)
const notJson = ref('')

watch(text, (now) => {
  try {
    published.value = JSON.parse(now)
    notJson.value = ''
    failed.value = ''
  } catch (error) {
    notJson.value = error.message
  }
})

const read = computed(() => readPublished(published.value))
const errors = computed(() => read.value.issues.filter((issue) => issue.severity !== 'warning'))

const setVersion = (version) => (text.value = pretty({ ...published.value, version }))
const reset = () => (text.value = pretty(oldWidget))

const failed = ref('')
onErrorCaptured((error) => {
  failed.value = error.message
  return false
})
</script>

<template>
  <section class="c11">
    <header class="c11-head">
      <span class="c11-badge">Live</span>
      <strong>Try it: an old widget, read today</strong>
      <span class="c11-hint">The kit’s Sticker renamed <code>text</code> to <code>label</code>. Edit the old widget, or say it’s from a newer Curlytail.</span>
      <button type="button" class="c11-button" @click="setVersion(published.version === 3 ? 2 : 3)">
        {{ published.version === 3 ? 'Back to version 2' : 'Make it version 3' }}
      </button>
      <button type="button" class="c11-button" @click="reset">Reset</button>
    </header>

    <div class="c11-body">
      <div class="c11-column">
        <h4 class="c11-title">As it was published</h4>
        <textarea v-model="text" class="c11-text" spellcheck="false" wrap="off" aria-label="The published widget" />
        <p v-if="notJson" class="c11-warn">Not JSON yet: {{ notJson }}</p>
      </div>

      <div class="c11-column">
        <h4 class="c11-title">As <code>readDefinition</code> reads it</h4>
        <pre class="c11-text c11-read">{{ pretty(read.definition) }}</pre>
        <ul v-if="read.changes.length" class="c11-changes">
          <li v-for="(change, at) in read.changes" :key="at">{{ change }}</li>
        </ul>
        <p v-else-if="!read.problem" class="c11-none">Nothing to bring up: the same object back.</p>
        <p v-if="read.problem" class="c11-warn">{{ read.problem }}</p>
      </div>

      <div class="c11-column c11-preview">
        <PhoneFrame label="What an app draws">
          <p v-if="failed" class="c11-refused">It couldn’t draw: {{ failed }}</p>
          <div v-else-if="errors.length" class="c11-refused">
            <strong>Skipped, as a loader would:</strong>
            <p v-for="(issue, at) in errors" :key="at">{{ issue.message }}</p>
          </div>
          <Widget v-else :kit="versionsKit" :definition="published" :data="story" />
        </PhoneFrame>
      </div>
    </div>
  </section>
</template>

<style scoped>
.c11 {
  margin: 1.75rem 0;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border);
  background: linear-gradient(180deg, var(--surface-2), var(--surface));
  box-shadow: var(--shadow);
  overflow: hidden;
}
.c11-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.7rem;
  padding: 0.75rem 1rem;
  border-bottom: 1px solid var(--border);
}
.c11-badge {
  padding: 0.1rem 0.5rem;
  border-radius: 999px;
  background: var(--gradient);
  color: #fff;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.c11-hint {
  flex: 1;
  min-width: 14rem;
  color: var(--muted);
  font-size: 0.85rem;
}
.c11-button {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 8px;
  padding: 0.2rem 0.65rem;
  font-size: 0.8rem;
}
.c11-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  padding: 1rem;
}
.c11-column {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  min-width: 0;
}
.c11-title {
  margin: 0;
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
.c11-text {
  width: 100%;
  min-height: 360px;
  margin: 0;
  padding: 0.75rem 0.9rem;
  resize: vertical;
  overflow: auto;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--code-bg);
  color: var(--code-text);
  font-family: var(--mono);
  font-size: 0.75rem;
  line-height: 1.55;
}
.c11-read {
  max-height: 360px;
  resize: none;
}
.c11-changes {
  margin: 0;
  padding-left: 1.1rem;
  color: var(--good);
  font-size: 0.82rem;
}
.c11-none {
  margin: 0;
  color: var(--muted);
  font-size: 0.82rem;
}
.c11-warn {
  margin: 0;
  color: var(--warn);
  font-size: 0.82rem;
}
.c11-preview {
  grid-column: 1 / -1;
  align-items: center;
}
.c11-refused {
  color: #b91c1c;
  font-size: 0.85rem;
}
.c11-refused p {
  margin: 0.4rem 0 0;
}
@media (max-width: 760px) {
  .c11-body {
    grid-template-columns: 1fr;
  }
}
</style>
