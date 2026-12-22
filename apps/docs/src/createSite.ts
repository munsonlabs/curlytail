import { createApp, createSSRApp } from 'vue'
import { createRouter, type RouterHistory } from 'vue-router'
import { addLucideIcons } from '@curlytail/pegboard'
import icons from 'virtual:docs-icons'
import { loaders } from 'virtual:docs-site'
import App from './App.vue'
import NotFound from './NotFound.vue'

// The header stays at the top: a heading gone to by its anchor is placed below it.
const BELOW_THE_HEADER = 120

/**
 * The site as a Vue app, a route for each page: made for a page built as HTML (`ssr`, hydrating what's there) or for
 * one drawn from nothing (the dev server). `history` is the browser's, or the build's in memory.
 */
export function createSite(history: RouterHistory, { ssr }: { ssr: boolean }) {
  addLucideIcons(icons)
  const routes = Object.entries(loaders).map(([path, component]) => ({ path, component }))
  const router = createRouter({
    history,
    routes: [...routes, { path: '/:missing(.*)*', component: NotFound }],
    scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? { el: decodeURIComponent(to.hash), top: BELOW_THE_HEADER } : { top: 0 }),
  })
  const app = (ssr ? createSSRApp : createApp)(App).use(router)
  return { app, router }
}
