import { createRouter, createWebHistory } from 'vue-router'

const HomePage = () => import('../pages/HomePage.vue')
const DashboardPage = () => import('../pages/DashboardPage.vue')
const EditorPage = () => import('../pages/EditorPage.vue')

const OWN_PAGES = ['home', 'dashboard', 'edit']

const moduleRoute = ({ path, name, component }) => ({ path: `/${path.replace(/^\//, '')}`, name, component })

/** The studio's pages and each module's, which the studio names none of: a module's page can't take a name of its own. */
export function createStudioRouter(modules, history = createWebHistory()) {
  for (const module of modules)
    for (const page of module.pages ?? [])
      if (OWN_PAGES.includes(page.name))
        throw new Error(`[curlytail] ${module.name}'s page can't be named "${page.name}": it's one of the studio's own.`)
  return createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: HomePage },
      { path: '/libraries/:library', name: 'dashboard', component: DashboardPage },
      { path: '/edit/:library', name: 'edit', component: EditorPage },
      ...modules.flatMap((module) => module.pages ?? []).map(moduleRoute),
      { path: '/:rest(.*)*', redirect: { name: 'home' } },
    ],
  })
}
