<script setup>
import { ref } from 'vue'
import { solutionFile, solutionPath } from '../files.js'
import CodeBlock from './CodeBlock.vue'

/** The milestone's solution, folded away: each file of it, for when you're stuck or done and want to compare. */
const props = defineProps({ milestone: { type: Number, required: true }, files: { type: Array, required: true } })
const shown = ref(false)
const langOf = (path) => (path.endsWith('.vue') ? 'vue' : path.endsWith('.json') ? 'json' : path.endsWith('.css') ? 'css' : 'js')
const codeOf = (path) => solutionFile(props.milestone, path)
</script>

<template>
  <section class="peek">
    <button type="button" class="peek-toggle" :aria-expanded="shown" @click="shown = !shown">
      <span>{{ shown ? 'Hide' : 'Stuck, or done? See' }} the solution</span>
      <span class="peek-files">{{ files.length }} file{{ files.length === 1 ? '' : 's' }}</span>
    </button>
    <div v-if="shown" class="peek-body">
      <CodeBlock v-for="path in files" :key="path" :code="codeOf(path)" :lang="langOf(path)" :file="`solutions/m${String(milestone).padStart(2, '0')}/${solutionPath(milestone, path)}`" />
    </div>
  </section>
</template>

<style scoped>
.peek {
  margin: 1.25rem 0;
}
.peek-toggle {
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  padding: 0.8rem 1rem;
  border-radius: var(--radius);
  border: 1px dashed var(--border-strong);
  background: transparent;
  color: var(--muted);
}
.peek-toggle:hover {
  color: var(--text);
  border-color: var(--accent);
}
.peek-files {
  font-family: var(--mono);
  font-size: 0.8rem;
}
</style>
