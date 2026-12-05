/** A rem in pixels, as the page's text size makes it, and 16 where there's no page to read it from. */
export const remPx = (): number => (typeof document === 'undefined' ? 16 : parseFloat(getComputedStyle(document.documentElement).fontSize) || 16)
