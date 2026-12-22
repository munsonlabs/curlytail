import { createRouter, createWebHistory } from 'vue-router'
import DeskPage from './pages/DeskPage.vue'
import HomePage from './pages/HomePage.vue'
import StudioPage from './pages/StudioPage.vue'
import type { NewsroomSignIn } from './signIn'

/** The newsroom's pages; any but home is for someone signed in, so the rest send the browser to the provider first. */
export function newsroomRouter(signIn: NewsroomSignIn) {
  const router = createRouter({
    history: createWebHistory(),
    routes: [
      { path: '/', name: 'home', component: HomePage },
      { path: '/desk', name: 'desk', component: DeskPage, meta: { signedIn: true } },
      // The studio routes itself under /studio/: every address there is this one page.
      { path: '/studio/:within(.*)*', name: 'studio', component: StudioPage, meta: { signedIn: true } },
    ],
  })
  router.beforeEach((to) => {
    if (!to.meta.signedIn || signIn.signedIn.value) return true
    void signIn.signIn(to.fullPath)
    return false
  })
  return router
}
