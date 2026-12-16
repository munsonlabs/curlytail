import { createApp } from 'vue'
import { createWebHistory } from 'vue-router'
import { provideHost } from '@curlytail/editor/host'
import StudioFrame from './frame/StudioFrame.vue'
import { createHost } from './host/createHost.js'
import { createStudioRouter } from './router/router.js'

/** The studio, ready to mount: its pages and each module's, the host provided to every one, drawn in the frame. */
export function createStudioApp({ base = '/', history = createWebHistory(base), ...options } = {}) {
  const router = createStudioRouter(options.modules ?? [], history)
  const host = createHost({ ...options, router })
  const studio = createApp(StudioFrame).use(router)
  provideHost(studio, host)
  return studio
}
