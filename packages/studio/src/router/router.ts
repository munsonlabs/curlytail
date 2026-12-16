import { type RouteLocationNormalized, type RouterHistory, createRouter, createWebHistory } from 'vue-router'
import type { ModulePage, StudioModule } from '@curlytail/editor/host'
import { scrollFor } from './scrollFor'

const HomePage = () => import('../pages/HomePage.vue')
const DashboardPage = () => import('../pages/DashboardPage.vue')
const ThemePage = () => import('../pages/ThemePage.vue')
const SamplesPage = () => import('../pages/SamplesPage.vue')
const LibrarySettingsPage = () => import('../pages/LibrarySettingsPage.vue')
const SettingsPage = () => import('../pages/SettingsPage.vue')
const ApiPage = () => import('../pages/ApiPage.vue')
const EditorPage = () => import('../pages/EditorPage.vue')

// A page is drawn afresh, and opened at its top, when this changes: another route, or another library.
export const pageKey = (route: RouteLocationNormalized) => `${String(route.name)}:${String(route.params.library ?? '')}`

const moduleRoute = ({ path, name, component, fills }: ModulePage) => ({ path: `/${path.replace(/^\//, '')}`, name, component, meta: { fills } })

const OWN_PAGES = ['home', 'settings', 'api', 'dashboard', 'theme', 'samples', 'library-settings', 'edit']

export function createStudioRouter(modules: readonly StudioModule[], history: RouterHistory = createWebHistory()) {
  for (const module of modules)
    for (const page of module.pages ?? [])
      if (OWN_PAGES.includes(page.name))
        throw new Error(`[curlytail] ${module.name}'s page can't be named "${page.name}": it's one of the studio's own.`)
  return createRouter({
    history,
    scrollBehavior: scrollFor(pageKey),
    routes: [
      { path: '/', name: 'home', component: HomePage },
      {
        path: '/settings',
        children: [
          { path: '', name: 'settings', component: SettingsPage },
          { path: 'api', name: 'api', component: ApiPage },
        ],
      },
      { path: '/libraries/:library', name: 'dashboard', component: DashboardPage },
      { path: '/libraries/:library/theme', name: 'theme', component: ThemePage },
      { path: '/libraries/:library/samples', name: 'samples', component: SamplesPage },
      { path: '/libraries/:library/settings', name: 'library-settings', component: LibrarySettingsPage },
      { path: '/edit/:library/:widget?', name: 'edit', component: EditorPage, meta: { fills: 'widget' } },
      ...modules.flatMap((module) => module.pages ?? []).map(moduleRoute),
      { path: '/:rest(.*)*', redirect: { name: 'home' } },
    ],
  })
}
