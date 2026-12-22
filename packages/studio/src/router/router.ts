import { type RouteRecordRaw, type RouterHistory, createRouter, createWebHistory } from 'vue-router'
import type { ModulePage, StudioModule } from '@curlytail/editor/host'
import { scrollFor } from './scrollFor'
import { type Shown, keepToShown } from './shownPages'

const HomePage = () => import('../pages/HomePage.vue')
const DashboardPage = () => import('../pages/DashboardPage.vue')
const ThemePage = () => import('../pages/ThemePage.vue')
const SamplesPage = () => import('../pages/SamplesPage.vue')
const LibrarySettingsPage = () => import('../pages/LibrarySettingsPage.vue')
const SettingsPage = () => import('../pages/SettingsPage.vue')
const ApiPage = () => import('../pages/ApiPage.vue')
const EditorPage = () => import('../pages/EditorPage.vue')

const moduleRoute = ({ path, name, component, fills }: ModulePage) => ({ path: `/${path.replace(/^\//, '')}`, name, component, meta: { fills } })

const OWN_PAGES: RouteRecordRaw[] = [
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
]

const namesIn = (routes: readonly RouteRecordRaw[]): unknown[] => routes.flatMap((route) => [route.name, ...namesIn(route.children ?? [])])
const OWN_NAMES = namesIn(OWN_PAGES).filter(Boolean)

// Kept to an element (`embedded`), the router leaves the window's scroll alone: the frame's own is `scrollWithin`'s.
export function createStudioRouter(
  modules: readonly StudioModule[],
  history: RouterHistory = createWebHistory(),
  shown: Shown = { embedded: false },
) {
  for (const module of modules)
    for (const page of module.pages ?? [])
      if (OWN_NAMES.includes(page.name))
        throw new Error(`[curlytail] ${module.name}'s page can't be named "${page.name}": it's one of the studio's own.`)
  const router = createRouter({
    history,
    scrollBehavior: shown.embedded ? undefined : scrollFor,
    routes: [...OWN_PAGES, ...modules.flatMap((module) => module.pages ?? []).map(moduleRoute), { path: '/:rest(.*)*', redirect: { name: 'home' } }],
  })
  keepToShown(router, shown)
  return router
}
