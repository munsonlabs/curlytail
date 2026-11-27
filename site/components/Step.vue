<script setup>
/** One step of a chapter: its number down the side, a title, and what to do. Steps join into a line down the page. */
defineProps({ n: { type: Number, required: true }, title: { type: String, required: true } })
</script>

<template>
  <section class="step" :id="`step-${n}`">
    <div class="step-rail" aria-hidden="true">
      <span class="step-number">{{ n }}</span>
    </div>
    <div class="step-content">
      <h3 class="step-title">{{ title }}</h3>
      <slot />
    </div>
  </section>
</template>

<style scoped>
.step {
  display: grid;
  grid-template-columns: 2.5rem minmax(0, 1fr);
  gap: 1rem;
  position: relative;
  padding-bottom: 1.5rem;
}
.step-rail {
  position: relative;
  display: flex;
  justify-content: center;
}
.step-rail::after {
  content: '';
  position: absolute;
  top: 2.4rem;
  bottom: -0.5rem;
  width: 2px;
  background: linear-gradient(var(--border-strong), transparent);
}
.step:last-of-type .step-rail::after {
  display: none;
}
.step-number {
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
  background: var(--surface-2);
  border: 1px solid var(--border-strong);
  font-weight: 700;
  font-size: 0.9rem;
}
.step-title {
  font-size: 1.15rem;
  margin: 0.3rem 0 0.75rem;
}
@media (max-width: 640px) {
  .step {
    grid-template-columns: 2rem minmax(0, 1fr);
    gap: 0.65rem;
  }
}
</style>
