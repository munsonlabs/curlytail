import type { Breakpoint, ByBreakpoint, Screen } from '../types'

export const SCREENS: readonly Screen[] = [
  { id: 'phone', breakpoint: 'sm', label: 'Phone', min: 0, preview: 390 },
  { id: 'tablet', breakpoint: 'md', label: 'Tablet', min: 640, preview: 820 },
  { id: 'desktop', breakpoint: 'lg', label: 'Desktop', min: 1024, preview: 1280 },
]

export const BREAKPOINTS: readonly Breakpoint[] = SCREENS.map((screen) => screen.breakpoint)

export const screenFor = (width: number): Screen => SCREENS.findLast((screen) => width >= screen.min) ?? SCREENS[0]!

export function atBreakpoint(values: ByBreakpoint | undefined, breakpoint: Breakpoint, fallback?: number): number | undefined {
  for (let index = BREAKPOINTS.indexOf(breakpoint); index >= 0; index--) {
    const value = values?.[BREAKPOINTS[index]!]
    if (value !== undefined) return value
  }
  return fallback
}
