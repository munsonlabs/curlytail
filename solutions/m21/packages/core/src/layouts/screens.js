/** The screens a layout is sized for, each a breakpoint from the width it starts at, and the width it's previewed at. */
export const SCREENS = [
  { id: 'phone', breakpoint: 'sm', label: 'Phone', min: 0, preview: 390 },
  { id: 'tablet', breakpoint: 'md', label: 'Tablet', min: 640, preview: 820 },
  { id: 'desktop', breakpoint: 'lg', label: 'Desktop', min: 1024, preview: 1280 },
]

export const BREAKPOINTS = SCREENS.map((screen) => screen.breakpoint)

/** The screen a width is: the widest whose `min` it reaches. */
export const screenFor = (width) => SCREENS.findLast((screen) => width >= screen.min) ?? SCREENS[0]

/** A value by breakpoint, `{ sm: 12, lg: 4 }`, at `breakpoint`: its own, else the nearest smaller one's, else `fallback`. */
export function atBreakpoint(values, breakpoint, fallback) {
  for (let index = BREAKPOINTS.indexOf(breakpoint); index >= 0; index--) {
    const value = values?.[BREAKPOINTS[index]]
    if (value !== undefined) return value
  }
  return fallback
}
