import type { ComputedRef, MaybeRefOrGetter, Ref, WritableComputedRef } from 'vue'
import type { BaseReference } from './base'

/** What a step points at: an element, a box (`{ getBoundingClientRect }`), or nothing for the middle of the window. */
export type TourTarget = Element | BaseReference | null | undefined

export interface GuidedTourStep {
  target?: MaybeRefOrGetter<TourTarget>
  title: string
  body: string
  tips?: string[]
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Sets up what the step points at (opening a panel, selecting something) before it's shown. */
  enter?: () => void
}

export interface GuidedTourOptions {
  storageKey?: string
  autoStart?: boolean
  /** How long, in ms, nothing's pressed, moved, scrolled or typed before an `autoStart` tour starts. */
  idleFor?: number
  onStart?: () => void
  onEnd?: () => void
}

export interface Tour<Step> {
  open: Ref<boolean>
  index: WritableComputedRef<number>
  current: ComputedRef<Step | undefined>
  /** What the shown step's card is placed against. */
  reference: ComputedRef<BaseReference | undefined>
  total: ComputedRef<number>
  hasNext: ComputedRef<boolean>
  hasPrev: ComputedRef<boolean>
  start: (index?: number) => void
  next: () => void
  prev: () => void
  goTo: (index: number) => void
  finish: () => void
}

export type GuidedTour = Tour<GuidedTourStep>
