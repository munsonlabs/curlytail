<script setup lang="ts">
import { TourCard, tourTarget, useGuidedTour } from '@munsonlabs/pegboard/tour'
import { BaseButton } from '@munsonlabs/pegboard'
import { SpecimenRow } from '../../../app/specimens'

// Each step points at an element by its data-tour, and can set it up first with enter().
const tour = useGuidedTour(() => [
  { target: tourTarget('demo-parts'), title: 'The parts', body: 'Each part of pegboard, by what it’s for.', side: 'right' },
  { target: tourTarget('stage'), title: 'The demo', body: 'The part itself, working.', side: 'top' },
  { target: tourTarget('demo-start'), title: 'Again any time', body: 'A tour starts wherever you put its button.' },
])
</script>

<template>
  <SpecimenRow label="Three steps over this page: the parts, the demo, and this button">
    <BaseButton color="neutral" icon="i-lucide-route" label="Start the tour" data-tour="demo-start" @click="tour.start" />
  </SpecimenRow>
  <TourCard :tour="tour" />
</template>
