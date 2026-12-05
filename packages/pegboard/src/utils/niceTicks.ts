import type { ScriptDocs } from '../types/docs'

const NICE_STEPS = [1, 2, 2.5, 5, 10]

/** The round step nearest to `rough`: 1, 2, 2.5 or 5 times a power of ten, and a whole number when `whole`. */
function niceStep(rough: number, whole: boolean) {
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = NICE_STEPS.find((each) => each * power >= rough && (!whole || Number.isInteger(each * power)))! * power
  return whole ? Math.max(1, step) : step
}

/** Decimal places a step needs, and one more, so `0.1 + 0.2` is written `0.3`. */
const placesOf = (step: number) => Math.max(0, Math.ceil(-Math.log10(step)) + 1)

/**
 * An axis's ticks from `low` to `high`: about `count` round numbers (steps of 1, 2, 2.5 or 5 times a power of ten),
 * the first at or below `low` and the last at or above `high`, so the data sits inside them. A range of one value is
 * widened to a step above it. `whole` keeps them whole numbers, for counts.
 */
export function niceTicks(low: number, high: number, count = 5, whole = false): number[] {
  if (!Number.isFinite(low) || !Number.isFinite(high)) throw new Error('[pegboard] niceTicks needs two finite numbers.')
  if (low > high) [low, high] = [high, low]
  if (low === high) high = low + (Math.abs(low) || 1)
  const step = niceStep((high - low) / Math.max(1, count), whole)
  const places = placesOf(step)
  const first = Math.floor(low / step + 1e-9)
  const last = Math.ceil(high / step - 1e-9)
  const ticks: number[] = []
  for (let index = first; index <= last; index++) ticks.push(Number((index * step).toFixed(places)) || 0)
  return ticks
}

export const docs: ScriptDocs = {
  niceTicks: {
    howItWorks: [
      'The span over the count gives a rough step, rounded up to 1, 2, 2.5 or 5 times a power of ten: with `whole`, the first of those that’s a whole number, and never under 1.',
      'The ticks start at the step at or below `low` and end at the one at or above `high`, each rounded to the step’s places, so none reads `0.30000000000000004`.',
    ],
  },
}
