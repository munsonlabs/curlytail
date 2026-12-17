export const ARROWS_AT = ['auto', 'row', 'bar'] as const

export interface CarouselControls {
  overRow: boolean
  bar: boolean
  arrowsInBar: boolean
  dots: boolean
}

interface ControlProps {
  arrows?: unknown
  dots?: unknown
  arrowsAt?: unknown
}

// `auto` puts the arrows in the bar when there are dots to share it with, else over the row.
export function carouselControls({ arrows, dots, arrowsAt }: ControlProps): CarouselControls {
  const at = arrowsAt === 'row' || arrowsAt === 'bar' ? arrowsAt : dots ? 'bar' : 'row'
  return {
    overRow: !!arrows && at === 'row',
    bar: !!dots || (!!arrows && at === 'bar'),
    arrowsInBar: !!arrows && at === 'bar',
    dots: !!dots,
  }
}

// A Repeat in the row is `display: contents`, so its items are slides of their own.
const SLIDES = ':scope > :not(.w-repeat), :scope > .w-repeat > *'

export const slidesOf = (row: HTMLElement): HTMLElement[] => [...row.querySelectorAll<HTMLElement>(SLIDES)]

// Scrolled to its end, the last slide is the current one, though it may never reach the row's start.
export function nearestSlide(starts: readonly number[], rowStart: number, atEnd: boolean): number {
  if (!starts.length) return 0
  if (atEnd) return starts.length - 1
  let nearest = 0
  starts.forEach((start, index) => {
    if (Math.abs(start - rowStart) < Math.abs(starts[nearest]! - rowStart)) nearest = index
  })
  return nearest
}
