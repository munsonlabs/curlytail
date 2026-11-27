<script>
/** What a Text is to the renderer: a line of words, drawn as a title, a body or a caption. */
export const spec = {
  type: 'Text',
  props: {
    text: { type: 'string', default: '', accepts: ['string', 'number'] },
    variant: { type: 'enum', options: ['title', 'body', 'caption'], default: 'body' },
  },
}
</script>

<script setup>
defineProps({ text: { type: [String, Number], default: '' }, variant: { type: String, required: true } })
</script>

<template>
  <p v-if="text !== '' && text != null" class="w-text" :class="`w-text--${variant}`">{{ text }}</p>
</template>

<style>
.w-text {
  margin: 0;
}
.w-text--title {
  font-size: var(--w-title-size);
  font-weight: var(--w-weight-bold);
}
.w-text--caption {
  font-size: var(--w-caption-size);
  color: var(--w-muted);
}
</style>
