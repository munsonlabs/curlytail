import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary: 'An image where images are picked: the picture, small, with its name; `pick` chooses it, `remove` takes it away.',
  props: {
    image: '`{ name, url }`.',
    selected: "Marks it as the image that's picked (`data-selected`).",
    busy: 'Holds back its remove button while something is under way.',
    ui: 'Classes for its parts: `root`, `pick` (the button picking it), `picture`, `name`, `remove` (a `BaseButton`).',
  },
  tryIt: 'Pick a picture, or take it away.',
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { ImageTile } from '@munsonlabs/pegboard'

const picked = ref(false)
const image = { name: 'logo.svg', url: '/logo.svg' }
</script>

<template>
  <ImageTile :image="image" :selected="picked" @pick="picked = true" @remove="picked = false" />
</template>`,
}
