export interface Bar {
  x: number
  y: number
  w: number
  h: number
}

const listOf = (value: unknown): unknown[] => (Array.isArray(value) ? value : typeof value === 'string' ? value.split(',') : [])

// A list as it is, or typed as text, `4, 8, 15`: anything that isn't a number left out.
export const valuesOf = (value: unknown): number[] =>
  listOf(value)
    .map((each) => (typeof each === 'string' ? each.trim() : each))
    .filter((each) => each !== '' && each !== null)
    .map(Number)
    .filter((each) => Number.isFinite(each))

export const labelsOf = (value: unknown): string[] =>
  listOf(value).map((each) => (typeof each === 'string' ? each.trim() : typeof each === 'number' ? String(each) : ''))

// The tallest the box's height, none below zero, `gap` between bars; a line goes through each bar's top middle.
export function barsOf(values: readonly number[], { width, height, gap = 4 }: { width: number; height: number; gap?: number }): Bar[] {
  if (!values.length) return []
  const top = Math.max(...values, 0) || 1
  const w = (width - gap * (values.length - 1)) / values.length
  return values.map((value, i) => {
    const h = (Math.max(value, 0) / top) * height
    return { x: i * (w + gap), y: height - h, w, h }
  })
}
