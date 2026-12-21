/** A screen and a phone: the widths a skeleton is held to its part's box at. */
export const WIDTHS = [
  ['on a screen', 1280],
  ['on a phone', 414],
] as const

/** How big each element `selector` finds is, as laid out, unrounded. */
export const sizesOf = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) => {
    const { width, height } = element.getBoundingClientRect()
    return { width, height }
  })
