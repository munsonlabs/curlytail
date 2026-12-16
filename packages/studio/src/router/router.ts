import { type RouteLocationNormalized, type RouterHistory, createRouter, createWebHistory } from 'vue-router'
import type { ModulePage, StudioModule } from '@curlytail/editor/host'
import { scrollFor } from './scrollFor'

const HomePage = () => import('../pages/HomePage.vue')
const DashboardPage = () => import('../pages/DashboardPage.vue')
const ThemePage = () => import('../pages/ThemePage.vue')
const SamplesPage = () => import('../pages/SamplesPage.vue')
const EditorPage = () => import('../pages/EditorPage.vue')

// A page is drawn afresh, and opened at its top, when this changes: another route, or another library.
export const pageKey = (route: RouteLocationNormalized) => `${String(route.name)}:${String(route.params.library ?? '')}`

const moduleRoute = ({ path, name, component, fills }: ModulePage) => ({ path: `/${path.replace(/^\//, '')}`, name, component, meta: { fills } })

export function createStudioRouter(modules: readonly StudioModule[], history: RouterHistory = createWebHistory()) {
  return createRouter({
    history,
    scrollBehavior: scrollFor(pageKey),
    routes: [
      { path: '/', name: 'home', component: HomePage },
      { path: '/libraries/:library', name: 'dashboard', component: DashboardPage },
      { path: '/libraries/:library/theme', name: 'theme', component: ThemePage },
      { path: '/libraries/:library/samples', name: 'samples', component: SamplesPage },
      { path: '/edit/:library/:widget?', name: 'edit', component: EditorPage, meta: { fills: 'widget' } },
      ...modules.flatMap((module) => module.pages ?? []).map(moduleRoute),
      { path: '/:rest(.*)*', redirect: { name: 'home' } },
    ],
  })
}
