import { nextTick } from 'vue'
import { DURATION_SLOW } from './durations'
import { canTransition, prefersReducedMotion } from './motion'
import type { PageRouter } from '../types/page'

/** How long the page has to stay unchanged to count as drawn, and the longest the next page is waited for. */
const QUIET = 40
const AT_MOST = 200

/**
 * Every page change of `router` (Vue Router's) as a view transition: the page before is captured, the router goes on,
 * and once the next page is drawn the two morph, what has the same `view-transition-name` on both (a header's pills, a
 * title) moving into place and the rest crossfading. A change that stays on the page (only its query or hash) is left
 * alone.
 */
export function transitionPages(router: PageRouter, { settles = (): Node | undefined => undefined } = {}): void {
  let drawn: (() => void) | undefined
  router.beforeResolve((to, from) => {
    if (!canTransition() || !from.matched.length || to.path === from.path) return
    return new Promise<void>((proceed) => {
      const change = document.startViewTransition(
        () =>
          new Promise<void>((done) => {
            drawn = done
            proceed()
          }),
      )
      // A change the next one cuts short is skipped, which rejects its `ready`: there's nothing left to do for it.
      change.ready.catch(() => {})
      const ends = change.finished.catch(() => {})
      changing = ends
      void ends.then(() => changing === ends && (changing = undefined))
    })
  })
  // After every navigation, gone through or not, so a transition never waits on one that won't come.
  router.afterEach(async () => {
    if (!drawn) return
    await nextTick()
    await settled(settles() ?? document.body)
    drawn?.()
    drawn = undefined
  })
}

/**
 * Every page change of `router` as the next page fading in, within `element` alone: for an app kept to its element
 * (`BaseApp`'s `contained`), where a view transition would take the whole document. A change that stays on the page is
 * left alone.
 */
export function fadePagesIn(router: PageRouter, element: () => Element | null | undefined): void {
  router.afterEach(async (to, from) => {
    if (prefersReducedMotion() || !from.matched.length || to.path === from.path) return
    await nextTick()
    element()?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: DURATION_SLOW, easing: 'ease-out' })
  })
}

/**
 * The style naming an element for a page change, so it glides from where it was on the page before to where it is on
 * this one (a header's pills, a card): a name used once on a page, any character a CSS name can't hold a `-`.
 */
export const glideName = (name: string): { viewTransitionName: string } => ({ viewTransitionName: name.replace(/[^\w-]/g, '-') })

/** The page change under way, settling once it's done: a page's content waits for it (`afterPageChange`). */
let changing: Promise<void> | undefined

/**
 * Settles once the page change under way has finished, at once when there's none. A page draws what it's loaded
 * after it: drawn as the pages morph, a page of widgets holds up the browser mid-animation, and the morph stutters.
 */
export const afterPageChange = (): Promise<void> => changing ?? Promise.resolve()

/** Settles once nothing in `root` has changed for `QUIET`ms, or after `AT_MOST`ms whatever it's doing. */
export function settled(root: Node, { quiet = QUIET, atMost = AT_MOST } = {}): Promise<void> {
  return new Promise((resolve) => {
    let calm: ReturnType<typeof setTimeout> | undefined
    const done = () => {
      clearTimeout(calm)
      clearTimeout(limit)
      watcher.disconnect()
      resolve()
    }
    const waitForCalm = () => {
      clearTimeout(calm)
      calm = setTimeout(done, quiet)
    }
    const watcher = new MutationObserver(waitForCalm)
    watcher.observe(root, { subtree: true, childList: true, attributes: true, characterData: true })
    const limit = setTimeout(done, atMost)
    waitForCalm()
  })
}
