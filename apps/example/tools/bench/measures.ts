import type { Shift } from './probe.ts'

export interface Request {
  url: string
  start: number
  end: number
  bytes: number
}

// As Web Vitals counts it: shifts less than a second apart are one window, five seconds at most, and the worst counts.
export function layoutShift(shifts: Shift[]): number {
  let worst = 0
  let window = 0
  let windowStart = -Infinity
  let last = -Infinity
  for (const { value, time } of [...shifts].sort((one, other) => one.time - other.time)) {
    if (time - last > 1000 || time - windowStart > 5000) {
      window = 0
      windowStart = time
    }
    window += value
    last = time
    worst = Math.max(worst, window)
  }
  return worst
}

// The longest run of requests each asked only once the one before had answered: the round trips waited in a row.
export function requestsInARow(requests: Request[]): number {
  const sorted = [...requests].sort((one, other) => one.start - other.start)
  const longest: number[] = []
  sorted.forEach((request, at) => {
    const waitedOn = longest.filter((_, earlier) => sorted[earlier]!.end <= request.start)
    longest[at] = 1 + Math.max(0, ...waitedOn)
  })
  return Math.max(0, ...longest)
}

export function median(values: number[]): number {
  const sorted = [...values].sort((one, other) => one - other)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2
}
