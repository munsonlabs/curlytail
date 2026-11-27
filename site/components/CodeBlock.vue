<script setup>
import { computed, ref } from 'vue'
import { highlight } from '../highlight.js'

/**
 * Code, highlighted, with its file's name and a copy button. `added` are the lines (from 1) a step adds, marked so the
 * eye goes straight to what's new; `lang` is js, vue, json or sh.
 */
const props = defineProps({
  code: { type: String, required: true },
  lang: { type: String, default: 'js' },
  file: { type: String, default: '' },
  added: { type: Array, default: () => [] },
  numbers: { type: Boolean, default: true },
})

const lines = computed(() => highlight(props.code, props.lang))
const isAdded = (at) => props.added.includes(at + 1)

const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(props.code.replace(/\n$/, ''))
    copied.value = true
    setTimeout(() => (copied.value = false), 1400)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <figure class="code-block">
    <figcaption class="code-block-head">
      <span class="code-block-dots" aria-hidden="true"><i /><i /><i /></span>
      <span class="code-block-file">{{ file || lang }}</span>
      <span v-if="added.length" class="code-block-new">+{{ added.length }} new</span>
      <button class="code-block-copy" type="button" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
    </figcaption>
    <pre class="code-block-body"><code><span
      v-for="(line, at) in lines"
      :key="at"
      class="code-line"
      :class="{ 'code-line--added': isAdded(at) }"
    ><span v-if="numbers" class="code-line-number">{{ at + 1 }}</span><span v-else class="code-line-gutter" /><span
      v-for="(token, t) in line"
      :key="t"
      :class="`tok-${token.kind}`"
    >{{ token.text }}</span>{{ '\n' }}</span></code></pre>
  </figure>
</template>

<style scoped>
.code-block {
  margin: 1.25rem 0;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--code-bg);
  overflow: hidden;
  box-shadow: var(--shadow);
}
.code-block-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0.85rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-family: var(--mono);
  font-size: 0.78rem;
  color: #9aa1ae;
}
.code-block-dots {
  display: flex;
  gap: 6px;
}
.code-block-dots i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #2a2e38;
}
.code-block-file {
  flex: 1;
  color: #c9ced8;
}
.code-block-new {
  color: var(--code-added-bar);
  font-weight: 600;
}
.code-block-copy {
  border: 1px solid rgba(255, 255, 255, 0.1);
  background: rgba(255, 255, 255, 0.04);
  color: #c9ced8;
  border-radius: 7px;
  padding: 0.15rem 0.6rem;
  font-size: 0.75rem;
}
.code-block-copy:hover {
  background: rgba(255, 255, 255, 0.1);
}
.code-block-body {
  margin: 0;
  padding: 0.85rem 0;
  overflow-x: auto;
  font-family: var(--mono);
  font-size: 0.84rem;
  line-height: 1.7;
  color: var(--code-text);
}
.code-block-body code {
  background: none;
  padding: 0;
  font-size: inherit;
  color: inherit;
}
.code-line {
  display: block;
  padding: 0 1rem 0 0;
  border-left: 3px solid transparent;
}
.code-line--added {
  background: var(--code-added);
  border-left-color: var(--code-added-bar);
}
.code-line-number {
  display: inline-block;
  width: 3rem;
  padding-right: 1rem;
  text-align: right;
  color: #3e4452;
  user-select: none;
}
.code-line-gutter {
  display: inline-block;
  width: 1rem;
}
.tok-comment {
  color: var(--code-comment);
  font-style: italic;
}
.tok-keyword {
  color: var(--code-keyword);
}
.tok-string {
  color: var(--code-string);
}
.tok-number {
  color: var(--code-number);
}
.tok-tag {
  color: var(--code-tag);
}
.tok-fn {
  color: var(--code-fn);
}
</style>
