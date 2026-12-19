import { createApp } from 'vue'
import { createWebHistory } from 'vue-router'
import { provideHost } from '@curlytail/editor/host'
import { transitionPages } from '@curlytail/pegboard'
import { createHost } from './host/createHost'
import StudioFrame from './frame/StudioFrame.vue'
import { createStudioRouter } from './router/router'
import { SESSION } from './signIn/session'
import type { StudioAppOptions } from './types'

export function createStudioApp({ base = '/', history = createWebHistory(base), ...options }: StudioAppOptions = {}) {
  const router = createStudioRouter(options.modules ?? [], history)
  transitionPages(router)
  const host = createHost({ ...options, router })
  const studio = createApp(StudioFrame).use(router)
  provideHost(studio, host)
  studio.provide(SESSION, options.session)
  return studio
}
