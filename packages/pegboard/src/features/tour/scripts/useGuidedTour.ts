import { nextTick, onMounted, onScopeDispose, ref, toValue, watch } from 'vue'
import { prefersReducedMotion } from '../../../utils/motion'
import { useTour } from './useTour'
import { whenIdle } from './whenIdle'
import type { ScriptDocs } from '../../../types/docs'
import type { GuidedTour, GuidedTourOptions, GuidedTourStep } from '../../../types/tour'

/** A step's target, found by its `data-tour` each time it's shown. */
export const tourTarget = (name: string) => (): Element | null => document.querySelector(`[data-tour="${name}"]`)

/**
 * A guided tour over the real UI: `steps()` are `{ target, title, body, tips?, side?, enter?
 * }`, a step's `enter` setting up what it points at (opening a panel, selecting something), its target read again once
 * that's drawn, and ringed (`data-tour-active`) while it's shown. Remembered as seen under `storageKey` once it ends;
 * with `autoStart`, it starts on a first visit, once the person has been idle for `idleFor` ms. Each step's target is scrolled to smoothly, or at once for a reader who's
 * asked for less motion.
 */
export function useGuidedTour(
  steps: () => GuidedTourStep[],
  { storageKey, autoStart = false, idleFor = 1500, onStart, onEnd }: GuidedTourOptions = {},
): GuidedTour {
  const drawn = ref(0)
  const tour = useTour(() => steps().map((step) => ({ ...step, target: () => (drawn.value, toValue(step.target)) })), {
    scrollIntoView: { behavior: prefersReducedMotion() ? 'instant' : 'smooth', block: 'center' },
  })

  watch([tour.open, tour.index], ([open]) => {
    if (!open) return
    tour.current.value?.enter?.()
    void nextTick(() => drawn.value++)
  })
  watch(tour.reference, (next, previous) => {
    if (previous instanceof Element) previous.removeAttribute('data-tour-active')
    if (next instanceof Element) next.setAttribute('data-tour-active', '')
  })
  watch(tour.open, (open) => {
    if (open) return
    onEnd?.()
    try {
      if (storageKey) localStorage.setItem(storageKey, '1')
    } catch {
      // Blocked storage only means the tour may show again next time.
    }
  })

  let stopWaiting = () => {}
  onScopeDispose(() => stopWaiting())

  function start() {
    stopWaiting()
    onStart?.()
    tour.start(0)
  }

  onMounted(() => {
    let seen = true
    try {
      seen = !storageKey || localStorage.getItem(storageKey) === '1'
    } catch {
      // No storage: treat it as seen, rather than showing it on every visit.
    }
    if (autoStart && !seen) stopWaiting = whenIdle(start, idleFor)
  })

  return { ...tour, start }
}

export const docs: ScriptDocs = {
  useGuidedTour: {
    howItWorks: [
      'It steps through `steps()`, one card at a time, placed against what the shown step points at. Each step’s `target` is found again each time it’s shown (`tourTarget` looks it up by `data-tour`), since what it points at may only exist once the step has set it up.',
      'Moving to a step runs its `enter()` first (opening a panel, say), then waits a tick so the target is drawn before the card points at it.',
      'The shown target gets a `data-tour-active` attribute, which the stylesheet rings.',
      'When the tour ends, it’s saved as seen under `storageKey`. With `autoStart`, it starts on a first visit only, and only once nothing’s been pressed, moved, scrolled or typed for `idleFor` ms and focus isn’t in a field or a dialog, so it never interrupts someone already at work.',
    ],
    tryIt: 'Start the tour.',
    usage: `<script setup lang="ts">
import { BaseButton } from '@curlytail/pegboard'
import { TourCard, tourTarget, useGuidedTour } from '@curlytail/pegboard/tour'

const tour = useGuidedTour(() => [
  { target: tourTarget('publish'), title: 'Publishing', body: 'Readers see it at once.' },
  { target: tourTarget('start'), title: 'Again any time', body: 'This button starts the tour.' },
])
</script>

<template>
  <BaseButton label="Publish" data-tour="publish" />
  <BaseButton label="Take the tour" data-tour="start" color="neutral" variant="outline" @click="tour.start" />
  <TourCard :tour="tour" />
</template>`,
  },
}
