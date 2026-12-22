import { createApp, effectScope, shallowRef, toValue } from 'vue'
import { createWebHistory } from 'vue-router'
import { provideHost } from '@curlytail/editor/host'
import { fadePagesIn, transitionPages } from '@curlytail/pegboard'
import { createHost } from './host/createHost'
import { EMBEDDING } from './frame/embedding'
import StudioFrame from './frame/StudioFrame.vue'
import { createStudioRouter } from './router/router'
import { scrollWithin } from './router/scrollFor'
import { showsPage } from './router/shownPages'
import { SESSION } from './signIn/session'
import type { StudioAppOptions } from './types'

export function createStudioApp({
  base = '/',
  history: given,
  embedded = false,
  scheme = embedded ? 'auto' : undefined,
  library,
  pages,
  ...options
}: StudioAppOptions = {}) {
  const history = given ?? createWebHistory(base)
  const shown = { embedded, library, pages }
  const router = createStudioRouter(options.modules ?? [], history, shown)
  const scroller = shallowRef<HTMLElement | null>(null)
  // A view transition takes the whole document: kept to an element, a page fades in within it instead.
  const stopScrolling = embedded ? scrollWithin(router, history, scroller) : undefined
  if (embedded) fadePagesIn(router, () => scroller.value)
  else transitionPages(router)
  // What the host and each module's `setup` watch or listen to, stopped as the studio's unmounted.
  const scope = effectScope()
  const host = scope.run(() => createHost({ ...options, router }))!
  const studio = createApp(StudioFrame).use(router)
  provideHost(studio, host)
  studio.provide(SESSION, options.session)
  studio.provide(EMBEDDING, {
    embedded,
    scroller,
    scheme: () => toValue(scheme),
    library,
    shows: showsPage(shown),
    heroMarks: embedded ? { mark: options.mark, paw: options.paw } : undefined,
  })
  studio.onUnmount(() => {
    stopScrolling?.()
    scope.stop()
    if (!given) history.destroy()
  })
  return studio
}
