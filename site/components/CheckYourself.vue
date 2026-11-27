<script setup>
import { ref } from 'vue'

/** A few questions to see whether it landed, each answer hidden until asked for. `questions` is `[{ q, a }]`. */
defineProps({ questions: { type: Array, required: true } })
const shown = ref({})
</script>

<template>
  <section class="quiz">
    <h3>Check yourself</h3>
    <ol class="quiz-list">
      <li v-for="(item, at) in questions" :key="at" class="quiz-item">
        <p class="quiz-q" v-html="item.q" />
        <button v-if="!shown[at]" type="button" class="quiz-show" @click="shown[at] = true">Show the answer</button>
        <p v-else class="quiz-a" v-html="item.a" />
      </li>
    </ol>
  </section>
</template>

<style scoped>
.quiz {
  margin: 2.5rem 0 1rem;
}
.quiz h3 {
  font-size: 1.3rem;
  margin-bottom: 0.75rem;
}
.quiz-list {
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: quiz;
  display: grid;
  gap: 0.75rem;
}
.quiz-item {
  counter-increment: quiz;
  padding: 0.9rem 1rem 0.9rem 3rem;
  position: relative;
  border-radius: var(--radius);
  background: var(--surface);
  border: 1px solid var(--border);
}
.quiz-item::before {
  content: counter(quiz);
  position: absolute;
  left: 1rem;
  top: 0.9rem;
  font-weight: 700;
  color: var(--accent);
}
.quiz-q {
  margin: 0 0 0.5rem;
  font-weight: 600;
}
.quiz-show {
  border: none;
  background: none;
  padding: 0;
  color: var(--accent);
  font-size: 0.9rem;
}
.quiz-a {
  margin: 0;
  color: var(--muted);
}
</style>
