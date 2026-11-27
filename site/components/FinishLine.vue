<script setup>
import { ref } from 'vue'

/** The command that says a milestone's done: its tests, and every earlier one's, against your code. */
const props = defineProps({ milestone: { type: Number, required: true } })
const command = `npm run check ${props.milestone}`
const copied = ref(false)
async function copy() {
  try {
    await navigator.clipboard.writeText(command)
    copied.value = true
    setTimeout(() => (copied.value = false), 1400)
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <section class="finish">
    <div class="finish-text">
      <h3>The finish line</h3>
      <p>
        Run milestone {{ milestone }}’s tests against your code. Each failure names what’s missing; when it’s green, you’re
        done, and milestones before it stay green too.
      </p>
    </div>
    <div class="finish-terminal">
      <div class="finish-bar"><i /><i /><i /><span>terminal</span></div>
      <div class="finish-line">
        <span class="finish-prompt">$</span>
        <code>{{ command }}</code>
        <button type="button" class="finish-copy" @click="copy">{{ copied ? 'Copied' : 'Copy' }}</button>
      </div>
      <div class="finish-out"><span class="finish-good">✓</span> Milestone {{ milestone }} done. On to the next one.</div>
    </div>
  </section>
</template>

<style scoped>
.finish {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr);
  gap: 1.25rem;
  align-items: center;
  margin: 1.5rem 0;
}
.finish h3 {
  font-size: 1.15rem;
  margin-bottom: 0.4rem;
}
.finish-text p {
  color: var(--muted);
  margin: 0;
}
.finish-terminal {
  border-radius: var(--radius);
  background: #0a0b0e;
  border: 1px solid rgba(255, 255, 255, 0.08);
  font-family: var(--mono);
  font-size: 0.85rem;
  color: #d7dae0;
  overflow: hidden;
}
.finish-bar {
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 0.5rem 0.75rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  color: #6b7280;
  font-size: 0.72rem;
}
.finish-bar i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #2a2e38;
}
.finish-bar span {
  margin-left: 0.5rem;
}
.finish-line,
.finish-out {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.85rem 0;
}
.finish-out {
  padding-bottom: 0.75rem;
  color: #8f96a3;
}
.finish-line code {
  flex: 1;
  background: none;
  padding: 0;
  color: #fff;
}
.finish-prompt,
.finish-good {
  color: #34d399;
}
.finish-copy {
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: #c9ced8;
  border-radius: 7px;
  padding: 0.1rem 0.55rem;
  font-size: 0.75rem;
}
@media (max-width: 760px) {
  .finish {
    grid-template-columns: 1fr;
  }
}
</style>
