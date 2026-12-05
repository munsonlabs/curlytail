<script setup>
import { ref } from 'vue'
import { hasRealRepo, realFile, REPO } from '../files.js'
import CodeBlock from './CodeBlock.vue'

/**
 * Your version beside the prototype's: each real file this chapter grows into, with what the real one adds and why. With
 * the prototype's repo beside this one, the real file opens right here; without, it's a link.
 * `files` is `[{ path, adds: ['what it adds, and why', …] }]`, `path` under `root` (`packages/core/src`, or another
 * package's, `packages/studio/src`).
 */
const props = defineProps({ files: { type: Array, required: true }, root: { type: String, default: 'packages/core/src' } })

const open = ref({})
const texts = ref({})
async function toggle(path) {
  open.value[path] = !open.value[path]
  if (open.value[path] && texts.value[path] === undefined) texts.value[path] = (await realFile(path, props.root)) ?? ''
}
const langOf = (path) => (path.endsWith('.vue') ? 'vue' : path.endsWith('.json') ? 'json' : path.endsWith('.css') ? 'css' : 'js')
</script>

<template>
  <section class="compare">
    <header class="compare-head">
      <h3>Compare with the real thing</h3>
      <p>
        You built the idea. Here’s where it lives in the prototype, and what the real file adds once the idea has to survive
        real apps.
      </p>
    </header>
    <article v-for="file in files" :key="file.path" class="compare-file">
      <div class="compare-file-head">
        <code class="compare-path">{{ root }}/{{ file.path }}</code>
        <button v-if="hasRealRepo" type="button" class="compare-open" @click="toggle(file.path)">
          {{ open[file.path] ? 'Hide' : 'Show the real file' }}
        </button>
        <a v-else class="compare-open" :href="`${REPO}/${root}/${file.path}`" target="_blank" rel="noreferrer">On GitHub ↗</a>
      </div>
      <ul class="compare-adds">
        <li v-for="(add, at) in file.adds" :key="at" v-html="add" />
      </ul>
      <CodeBlock v-if="open[file.path] && texts[file.path]" :code="texts[file.path]" :lang="langOf(file.path)" :file="file.path" />
    </article>
  </section>
</template>

<style scoped>
.compare {
  margin: 2.5rem 0 1.5rem;
}
.compare-head h3 {
  font-size: 1.3rem;
}
.compare-head p {
  color: var(--muted);
  margin: 0.4rem 0 1rem;
}
.compare-file {
  padding: 1rem 1.1rem;
  margin-bottom: 0.85rem;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--surface);
}
.compare-file-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}
.compare-path {
  background: none;
  padding: 0;
  font-weight: 600;
}
.compare-open {
  border: 1px solid var(--border);
  background: var(--surface-2);
  border-radius: 8px;
  padding: 0.2rem 0.7rem;
  font-size: 0.82rem;
  color: var(--text);
}
.compare-adds {
  margin: 0.75rem 0 0;
  padding-left: 1.1rem;
  color: var(--muted);
}
.compare-adds li {
  margin-bottom: 0.3rem;
}
</style>
