<script setup>
import { computed } from 'vue'
import { progress } from '../progress.js'

/**
 * What to build yourself, as tasks to tick, kept in this browser. `tasks` is `[{ id, text, hint? }]`; `id` is unique
 * across the site (`kits-define-source`). A hint is folded away until it's wanted.
 */
const props = defineProps({ tasks: { type: Array, required: true } })
const doneCount = computed(() => props.tasks.filter((task) => progress.tasks[task.id]).length)
const toggle = (id) => (progress.tasks[id] = !progress.tasks[id])
</script>

<template>
  <section class="turn">
    <header class="turn-head">
      <h3>Your turn</h3>
      <span class="turn-count">{{ doneCount }} / {{ tasks.length }}</span>
    </header>
    <p class="turn-lead">In <code>workspace/</code>, build it yourself. Peek at the steps above, not the solution, until you’re stuck.</p>
    <ul class="turn-list">
      <li v-for="task in tasks" :key="task.id" class="turn-item" :class="{ 'turn-item--done': progress.tasks[task.id] }">
        <button type="button" class="turn-check" :aria-pressed="!!progress.tasks[task.id]" @click="toggle(task.id)">
          <span aria-hidden="true">{{ progress.tasks[task.id] ? '✓' : '' }}</span>
          <span class="sr-only">Done</span>
        </button>
        <div>
          <span class="turn-text" v-html="task.text" />
          <details v-if="task.hint" class="turn-hint">
            <summary>Hint</summary>
            <span v-html="task.hint" />
          </details>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.turn {
  margin: 2.5rem 0 1.5rem;
  padding: 1.25rem 1.35rem;
  border-radius: calc(var(--radius) + 4px);
  border: 1px solid var(--border-strong);
  background:
    linear-gradient(var(--surface), var(--surface)) padding-box,
    var(--gradient) border-box;
  border-color: transparent;
}
.turn-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}
.turn-head h3 {
  font-size: 1.3rem;
}
.turn-count {
  font-family: var(--mono);
  font-size: 0.85rem;
  color: var(--muted);
}
.turn-lead {
  color: var(--muted);
  margin: 0.4rem 0 1rem;
}
.turn-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.6rem;
}
.turn-item {
  display: grid;
  grid-template-columns: 1.6rem minmax(0, 1fr);
  gap: 0.75rem;
  align-items: start;
}
.turn-check {
  width: 1.5rem;
  height: 1.5rem;
  margin-top: 0.1rem;
  border-radius: 7px;
  border: 1.5px solid var(--border-strong);
  background: var(--surface-2);
  color: #fff;
  font-weight: 700;
  font-size: 0.85rem;
  line-height: 1;
}
.turn-item--done .turn-check {
  background: var(--good);
  border-color: var(--good);
}
.turn-item--done .turn-text {
  color: var(--muted);
  text-decoration: line-through;
  text-decoration-color: var(--faint);
}
.turn-hint {
  margin-top: 0.3rem;
  font-size: 0.9rem;
  color: var(--muted);
}
.turn-hint summary {
  cursor: pointer;
  color: var(--accent);
  font-size: 0.82rem;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
</style>
