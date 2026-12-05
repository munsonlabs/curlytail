import { nextTick } from 'vue'

/**
 * How an editor's parts grow out of what opened them: FLIP, with the Web Animations API. For a reader who'd rather
 * nothing moved (`prefers-reduced-motion`), they fade in and out where they are instead, and a morph is instant.
 */

const EASE = 'cubic-bezier(0.2, 0.8, 0.2, 1)'
const DURATION = 320
const FADE = 150

export const prefersReducedMotion = (): boolean => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
const reducedMotion = prefersReducedMotion

/**
 * Runs `change`, then FLIPs what took the place of the `[data-morph]` element: measured First and Last, the newcomer is
 * Inverted to the old one's size and Played back to its own, its contents fading in as it grows (the AI's Ask pill into
 * its prompt). Both are anchored at the same centre line, so animating the box's size is all it takes.
 */
export async function morph(change: () => void, selector = '[data-morph]'): Promise<void> {
  const first = typeof document === 'undefined' ? undefined : document.querySelector(selector)?.getBoundingClientRect()
  change()
  if (!first || reducedMotion()) return
  await nextTick()
  const element = document.querySelector<HTMLElement>(selector)
  if (!element?.animate) return
  const last = element.getBoundingClientRect()
  const overflow = element.style.overflow
  element.style.overflow = 'hidden'
  const grow = element.animate(
    [
      { width: `${first.width}px`, height: `${first.height}px` },
      { width: `${last.width}px`, height: `${last.height}px` },
    ],
    { duration: DURATION, easing: EASE },
  )
  for (const child of element.children) {
    child.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: DURATION, easing: 'ease-out' })
  }
  grow.onfinish = grow.oncancel = () => (element.style.overflow = overflow)
}

function onto(element: Element, rect: DOMRect): string {
  const own = element.getBoundingClientRect()
  return `translate(${rect.left - own.left}px, ${rect.top - own.top}px) scale(${rect.width / own.width}, ${rect.height / own.height})`
}

/**
 * Grows `element` (a panel, as it enters) out of `from` (the button that opened it) into its place:
 * FLIP again, its box starting on the button's, its contents fading in once it's most of the way.
 */
export function spawnFrom(element: Element, from: DOMRect | null | undefined, done: () => void): void {
  if (!from || !element.animate) return done()
  if (reducedMotion()) return fade(element, [0, 1], done)
  const grow = element.animate(
    [
      { transform: onto(element, from), opacity: 0.4, transformOrigin: 'top left' },
      { transform: 'none', opacity: 1, transformOrigin: 'top left' },
    ],
    { duration: 300, easing: EASE },
  )
  for (const child of element.children)
    child.animate([{ opacity: 0 }, { opacity: 0, offset: 0.45 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' })
  grow.onfinish = grow.oncancel = () => done()
}

/** Shrinks `element` (a panel, as it leaves) back into `to` (its button), fading as it goes. */
export function returnTo(element: Element, to: DOMRect | null | undefined, done: () => void): void {
  if (!to || !element.animate) return done()
  if (reducedMotion()) return fade(element, [1, 0], done)
  for (const child of element.children)
    child.animate([{ opacity: 1 }, { opacity: 0, offset: 0.4 }, { opacity: 0 }], { duration: 240, fill: 'forwards' })
  const shrink = element.animate(
    [
      { transform: 'none', opacity: 1, transformOrigin: 'top left' },
      { transform: onto(element, to), opacity: 0.2, transformOrigin: 'top left' },
    ],
    { duration: 240, easing: EASE, fill: 'forwards' },
  )
  shrink.onfinish = shrink.oncancel = () => done()
}

/** Fades `element` in place, from one opacity to another: the motion there is, for a reader who'd rather none. */
function fade(element: Element, [from, to]: [number, number], done: () => void): void {
  // Gone, it stays gone until it's taken away.
  const fill = to === 0 ? 'forwards' : 'none'
  const fading = element.animate([{ opacity: from }, { opacity: to }], { duration: FADE, easing: 'linear', fill })
  fading.onfinish = fading.oncancel = () => done()
}

/** Whether the browser morphs between a page's states (the View Transitions API), and the reader wants motion. */
export const canTransition = (): boolean => typeof document !== 'undefined' && typeof document.startViewTransition === 'function' && !reducedMotion()
