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
  padding: 4px 12px;
  border: 1px solid #c2410c;
  border-radius: 999px;
  background: transparent;
  color: #c2410c;
  font: inherit;
  cursor: pointer;
}
.w-button.is-active {
  background: #c2410c;
  color: #fff;
}
</style>
