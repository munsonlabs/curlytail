import type { ComponentDocs } from '../../../../types/docs'

export const docs: ComponentDocs = {
  summary:
    'A value dragged along a track, or stepped with the arrows: Reka UI’s slider. A number is one thumb; a list of numbers is a thumb each. `class` and `style` go on it; any other attribute or listener (`aria-label`) on each thumb.',
  props: {
    min: 'The least it goes to.',
    max: 'The most it goes to.',
    step: 'What it moves by.',
    color: 'Its range and its thumbs’ ring: `neutral` for ink.',
    size: 'How thick its track and how big its thumb.',
    disabled: 'Can’t be moved.',
    orientation: 'Which way it runs.',
    ui: 'Classes for its parts: `root`, `track`, `range` the filled part of it, `thumb` each thumb.',
  },
  cssVariables: {
    '--base-slider-track-size': 'How thick its track is.',
    '--base-slider-thumb-size': 'Its thumbs’ width and height.',
  },
  models: { modelValue: 'Its value: a number, or a number for each thumb.' },
  events: { change: 'A value let go of, as a drag ends or a key moves it.' },
  howItWorks: ['Its `el` is its first thumb, and its `focus()` focuses it.'],
  usage: `<script setup lang="ts">
import { ref } from 'vue'
import { BaseSlider } from '@munsonlabs/pegboard'

const gap = ref(8)
</script>

<template>
  <BaseSlider v-model="gap" :min="0" :max="32" :step="4" aria-label="Gap" />
</template>`,
}
