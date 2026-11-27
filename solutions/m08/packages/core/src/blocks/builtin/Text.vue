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
  font-size: 1.25rem;
  font-weight: 700;
}
.w-text--caption {
  font-size: 0.8rem;
  opacity: 0.65;
}
</style>
