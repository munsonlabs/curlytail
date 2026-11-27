<script setup>
/**
 * A note beside the text: `why` (the reason it's built this way), `problem` (what goes wrong without it), `tip`, or
 * `warn`. Its title says which, unless `title` says otherwise.
 */
const props = defineProps({ kind: { type: String, default: 'why' }, title: { type: String, default: '' } })

const LOOKS = {
  why: { icon: '◆', label: 'Why it’s built this way' },
  problem: { icon: '!', label: 'The problem' },
  tip: { icon: '✦', label: 'Tip' },
  warn: { icon: '▲', label: 'Watch out' },
}
const look = LOOKS[props.kind] ?? LOOKS.why
</script>

<template>
  <aside class="callout" :class="`callout--${kind}`">
    <div class="callout-head">
      <span class="callout-icon" aria-hidden="true">{{ look.icon }}</span>
      <strong>{{ title || look.label }}</strong>
    </div>
    <div class="callout-body"><slot /></div>
  </aside>
</template>

<style scoped>
.callout {
  margin: 1.5rem 0;
  padding: 1rem 1.15rem;
  border-radius: var(--radius);
  border: 1px solid var(--border);
  background: var(--surface);
}
.callout--why {
  border-color: rgba(255, 122, 61, 0.3);
  background: linear-gradient(180deg, var(--accent-soft), transparent 140%), var(--surface);
}
.callout--problem {
  border-color: rgba(96, 165, 250, 0.3);
  background: linear-gradient(180deg, var(--info-soft), transparent 140%), var(--surface);
}
.callout--tip {
  border-color: rgba(52, 211, 153, 0.3);
  background: linear-gradient(180deg, var(--good-soft), transparent 140%), var(--surface);
}
.callout--warn {
  border-color: rgba(251, 191, 36, 0.35);
  background: linear-gradient(180deg, var(--warn-soft), transparent 140%), var(--surface);
}
.callout-head {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  margin-bottom: 0.4rem;
  font-size: 0.82rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.callout-icon {
  display: grid;
  place-items: center;
  width: 1.4rem;
  height: 1.4rem;
  border-radius: 7px;
  font-size: 0.75rem;
  background: var(--surface-3);
}
.callout--why .callout-icon {
  color: var(--accent);
}
.callout--problem .callout-icon {
  color: var(--info);
}
.callout--tip .callout-icon {
  color: var(--good);
}
.callout--warn .callout-icon {
  color: var(--warn);
}
.callout-body :deep(p:last-child) {
  margin-bottom: 0;
}
</style>
