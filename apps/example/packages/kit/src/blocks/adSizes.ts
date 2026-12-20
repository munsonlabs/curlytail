export type AdSize = readonly [number, number] | 'fluid'

export interface SizesByWidth {
  sm?: string
  md?: string
  lg?: string
}

const widthClass = (width: number): keyof SizesByWidth => (width < 300 ? 'sm' : width < 500 ? 'md' : 'lg')

// "300x250, fluid" as sizes; anything else in it is dropped.
export function parseSizes(text: unknown): AdSize[] {
  return String(text ?? '')
    .split(/[\s,]+/)
    .filter(Boolean)
    .flatMap((size): AdSize[] => {
      if (size === 'fluid') return ['fluid']
      const match = /^(\d+)x(\d+)$/.exec(size)
      return match ? [[Number(match[1]), Number(match[2])]] : []
    })
}

// The sizes for a slot this wide: its width's own, else the slot's.
export const sizesFor = (width: number, sizes: unknown, byWidth?: SizesByWidth | null): AdSize[] => parseSizes(byWidth?.[widthClass(width)] ?? sizes)

// Room kept for the ad, so the page doesn't jump when it comes: its tallest size; none for fluid.
export function reservedHeight(sizes: AdSize[]): number | undefined {
  if (!sizes.length || sizes.includes('fluid')) return undefined
  return Math.max(...sizes.map((size) => (size === 'fluid' ? 0 : size[1])))
}

export const sizesLabel = (sizes: AdSize[]) => sizes.map((size) => (size === 'fluid' ? size : size.join('×'))).join(', ')
