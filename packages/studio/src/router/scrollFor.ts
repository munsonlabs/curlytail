import { nextTick, type Ref } from 'vue'
import type { Router, RouterHistory, RouterScrollBehavior } from 'vue-router'
import { pageKey } from './pageKey'

// A page's content comes in after it opens: going back, it's scrolled once it's tall enough, or after this many ms.
const LONGEST_WAIT = 1500

function tallEnoughFor(top: number, room: () => number) {
  return new Promise<void>((resolve) => {
    const until = Date.now() + LONGEST_WAIT
    const check = () => {
      if (room() >= top || Date.now() > until) resolve()
      else setTimeout(check, 50)
    }
    check()
  })
}

export const scrollFor: RouterScrollBehavior = (to, from, saved) => {
  if (saved) return tallEnoughFor(saved.top ?? 0, () => document.documentElement.scrollHeight - globalThis.innerHeight).then(() => saved)
  return pageKey(to) === pageKey(from) ? false : { top: 0 }
}

/**
 * `scrollFor` on `scroller`, the element the pages scroll in, for a studio kept to one: the router scrolls only the
 * window, so where each page was left is kept here, and going back is what `history` hears. Answers how to stop.
 */
export function scrollWithin(router: Router, history: RouterHistory, scroller: Readonly<Ref<HTMLElement | null>>) {
  const left = new Map<string, number>()
  let goingBack = false
  const stops = [
    history.listen(() => (goingBack = true)),
    router.beforeEach((_to, from) => {
      if (scroller.value) left.set(from.fullPath, scroller.value.scrollTop)
    }),
    router.afterEach(async (to, from, failure) => {
      const back = goingBack
      goingBack = false
      await nextTick()
      const element = scroller.value
      if (failure || !element) return
      if (!back) {
        if (pageKey(to) !== pageKey(from)) element.scrollTop = 0
        return
      }
      const top = left.get(to.fullPath) ?? 0
      await tallEnoughFor(top, () => element.scrollHeight - element.clientHeight)
      element.scrollTop = top
    }),
  ]
  return () => stops.forEach((stop) => stop())
}
