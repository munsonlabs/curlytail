import type { RouteLocationNormalized, RouterScrollBehavior } from 'vue-router'

// A page's content comes in after it opens: going back, it's scrolled once it's tall enough, or after `atMost` ms.
function tallEnoughFor(top: number, atMost = 1500) {
  return new Promise<void>((resolve) => {
    const until = Date.now() + atMost
    const check = () => {
      const room = document.documentElement.scrollHeight - globalThis.innerHeight
      if (room >= top || Date.now() > until) resolve()
      else setTimeout(check, 50)
    }
    check()
  })
}

export const scrollFor =
  (pageKey: (route: RouteLocationNormalized) => string): RouterScrollBehavior =>
  (to, from, saved) => {
    if (saved) return tallEnoughFor(saved.top ?? 0).then(() => saved)
    return pageKey(to) === pageKey(from) ? false : { top: 0 }
  }
