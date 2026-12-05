import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'
import type { CardVariant } from './Card.types'

const CARD_VARIANT: InjectionKey<ComputedRef<CardVariant>> = Symbol('pegboard card variant')
const IN_CARD: InjectionKey<boolean> = Symbol('pegboard in a card')

/** The variant the cards and stat tiles inside take when they're given none: a floating dashboard's panel gives `subtle`. */
export const provideCardVariant = (variant: () => CardVariant) => provide(CARD_VARIANT, computed(variant))

/** The variant a card is drawn as: its own, or what's round it gives, or `outline`. */
export function useCardVariant(own: () => CardVariant | undefined) {
  const given = inject(CARD_VARIANT, undefined)
  return computed(() => own() ?? given?.value ?? 'outline')
}

/** A card is the frame of what's in it, so a table inside draws none of its own. */
export const provideInCard = () => provide(IN_CARD, true)
export const useInCard = () => inject(IN_CARD, false)
