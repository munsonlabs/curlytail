import { type RouteLocationNormalized, type RouterHistory, createRouter, createWebHistory } from 'vue-router'
import type { ModulePage, StudioModule } from '@curlytail/editor/host'

const EditorPage = () => import('../pages/EditorPage.vue')
const NoPage = () => import('../pages/NoPage.vue')

// A page is drawn afresh, and opened at its top, when this changes: another route, or another library.
export const pageKey = (route: RouteLocationNormalized) => `${String(route.name)}:${String(route.params.library ?? '')}`

const moduleRoute = ({ path, name, component, fills }: ModulePage) => ({ path: `/${path.replace(/^\//, '')}`, name, component, meta: { fills } })

export function createStudioRouter(modules: readonly StudioModule[], history: RouterHistory = createWebHistory()) {
  return createRouter({
    history,
    scrollBehavior: (to, from, saved) => saved ?? (pageKey(to) === pageKey(from) ? false : { top: 0 }),
    routes: [
      { path: '/edit/:library/:widget?', name: 'edit', component: EditorPage, meta: { fills: 'widget' } },
      ...modules.flatMap((module) => module.pages ?? []).map(moduleRoute),
      // Every library's page, until there is one: whatever isn't a page says so here.
      { path: '/:rest(.*)*', name: 'home', component: NoPage },
    ],
  })
}
