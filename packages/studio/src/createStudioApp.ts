import { createApp, effectScope, shallowRef } from 'vue'
import { createWebHistory } from 'vue-router'
import { provideHost } from '@curlytail/editor/host'
import { fadePagesIn, transitionPages } from '@curlytail/pegboard'
import { createHost } from './host/createHost'
import { EMBEDDING } from './frame/embedding'
import StudioFrame from './frame/StudioFrame.vue'
import { createStudioRouter } from './router/router'
import { scrollWithin } from './router/scrollFor'
import { SESSION } from './signIn/session'
import type { StudioAppOptions } from './types'

export function createStudioApp({ base = '/', history: given, embedded = false, ...options }: StudioAppOptions = {}) {
  const history = given ?? createWebHistory(base)
  const router = createStudioRouter(options.modules ?? [], history, { embedded })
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
  studio.provide(EMBEDDING, { embedded, scroller })
  studio.onUnmount(() => {
    stopScrolling?.()
    scope.stop()
    if (!given) history.destroy()
  })
  return studio
}
