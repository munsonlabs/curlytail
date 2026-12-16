<script>
/** What a Button is to the renderer: words to tap, pressed while `active` (saved, followed). */
export const spec = {
  type: 'Button',
  clickable: true,
  props: {
    label: { type: 'string', default: 'Button', accepts: ['string', 'number'] },
    active: { type: 'boolean', default: false, accepts: ['boolean'] },
  },
}
</script>

<script setup>
defineProps({ label: { type: [String, Number], default: '' }, active: { type: Boolean, default: false } })
</script>

<template>
  <button type="button" class="w-button" :class="{ 'is-active': active }" :aria-pressed="active">{{ label }}</button>
</template>

<style>
.w-button {
  padding: var(--w-button-padding);
  border: 1px solid var(--w-accent);
  border-radius: var(--w-button-radius);
  background: transparent;
  color: var(--w-accent);
  font: inherit;
  font-size: var(--w-caption-size);
  cursor: pointer;
}
.w-button.is-active {
  background: var(--w-accent);
  color: var(--w-accent-contrast);
}
</style>
