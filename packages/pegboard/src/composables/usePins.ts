import { inject, provide, type InjectionKey } from 'vue'

export type PinSide = 'start' | 'end'

export interface Pins {
  /** Where a panel pinned to `side` opens: beside the page, outside what's squeezed. */
  target(side: PinSide): HTMLElement | null
  /** Takes `width` at `side`, the page squeezed into what's left, till what it returns is called. */
  hold(side: PinSide, width: () => number): () => void
}

const PINS: InjectionKey<Pins> = Symbol('pegboard pins')

export const providePins = (pins: Pins) => provide(PINS, pins)

/** `BaseApp`'s sides a panel pins to; none in a `contained` one, or outside a `BaseApp`. */
export const usePins = () => inject(PINS, null)
