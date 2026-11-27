<script>
/** What a Card is to the renderer: a raised box with a body, and a header, a picture's place and a footer by name. */
export const spec = {
  type: 'Card',
  container: true,
  clickable: true,
  slots: { header: {}, media: {}, footer: {} },
  props: {
    gap: { type: 'string', default: 'var(--w-gap)' },
  },
}
</script>

<script setup>
defineProps({ gap: { type: String, required: true } })
</script>

<template>
  <div class="w-card">
    <div v-if="$slots.media" class="w-card-media"><slot name="media" /></div>
    <div v-if="$slots.header" class="w-card-header" :style="{ gap }"><slot name="header" /></div>
    <div v-if="$slots.default" class="w-card-body" :style="{ gap }"><slot /></div>
    <div v-if="$slots.footer" class="w-card-footer" :style="{ gap }"><slot name="footer" /></div>
  </div>
</template>

<style>
.w-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--w-card-radius);
  background: var(--w-card-bg);
}
.w-card-header,
.w-card-body,
.w-card-footer {
  display: flex;
  padding: var(--w-card-padding);
}
.w-card-body {
  flex-direction: column;
}
.w-card-header,
.w-card-footer {
  align-items: center;
  justify-content: space-between;
}
.w-card-header + .w-card-body {
  padding-top: 0;
}
</style>
