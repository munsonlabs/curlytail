import '@curlytail/pegboard/style.css'
import './main.css'
import { createApp } from 'vue'
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { readStudioConfig } from '@curlytail/studio'
import App from './App.vue'
import { ADMIN } from './admin'
import { adminRouter } from './router'
import { adminSignIn } from './signIn'

// The icons the studio and the kit name that aren't built in are fetched, as the studio's own page fetches them.
addLucideIcons(lucideFromCdn('0.469.0'))

function showProblem(problem: string) {
  console.error(problem)
  document.querySelector('#app')!.textContent = problem
}

// Its API and its provider are `/studio.json`'s, as the studio's own page reads them; then who's signed in, then the pages.
async function start() {
  const { config, problem } = await readStudioConfig()
  const oidc = config?.oidc
  if (!oidc) return showProblem(problem ?? 'The admin signs in with a provider: /studio.json names none.')
  const signIn = adminSignIn(oidc)
  const back = await signIn.restore()
  const router = adminRouter(signIn)
  if (back) await router.replace(back)
  createApp(App).use(router).provide(ADMIN, { api: config.api, signIn }).mount('#app')
}

start().catch((error: Error) => showProblem(`The admin couldn’t start: ${error.message}`))
