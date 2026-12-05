import type { ComponentDocs } from '../../../../../types/docs'

export const docs: ComponentDocs = {
  summary: "A guided tour's card, beside whatever the current step points at: its words, tips, progress, and the way on.",
  props: {
    tour: "`useGuidedTour()`'s answer.",
    finishLabel: "What the last step's button says (`done`, from `BaseApp`'s labels, without it).",
    ui: 'Classes for its parts: `root` the card, `head` its count and close, `title`, `body`, `tips`, `progress` its bar, `foot` its buttons.',
  },
  usage: `<script setup lang="ts">
import { BaseButton } from '@munsonlabs/pegboard'
import { TourCard, tourTarget, useGuidedTour } from '@munsonlabs/pegboard/tour'

const tour = useGuidedTour(() => [{ target: tourTarget('publish'), title: 'Publishing', body: 'Readers see it at once.' }])
</script>

<template>
  <BaseButton label="Publish" data-tour="publish" @click="tour.start" />
  <TourCard :tour="tour" finish-label="Got it" />
</template>`,
}
