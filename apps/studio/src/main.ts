import '@curlytail/pegboard/style.css'
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { createStudioApp, readStudioConfig, type SignedIn, type SignInOptions, signIn } from '@curlytail/studio'
import { builtInApp, buildsStudio } from '@curlytail/studio/modules/builds'
import { modules } from './modules'

addLucideIcons(lucideFromCdn('0.469.0'))

const pages = modules.map((module) => (module.name === 'builds' ? buildsStudio({ followInstalls: import.meta.env.DEV }) : module))

function showProblem(problem: string) {
  console.error(problem)
  document.querySelector('#studio')!.textContent = problem
}

// The provider's settings are fetched before the page is sent to it, so a mistyped issuer, a provider that's down or one
// refusing this page's origin rejects here.
async function signInOrSay(oidc: SignInOptions): Promise<SignedIn> {
  try {
    return await signIn(oidc)
  } catch (error) {
    return {
      problem:
        `Signing in couldn’t start: ${oidc.issuer} didn’t answer with its OIDC settings (${(error as Error).message}). ` +
        `Check that studio.json’s oidc.issuer is the provider’s issuer, that the provider is up, and that it allows this page’s address.`,
    }
  }
}

// Its API and its sign-in are `/studio.json`'s, read on its own address, so one build is any studio; signed in first
// when it names a provider, as its API answers nobody else.
async function start() {
  const { config, problem } = await readStudioConfig()
  if (!config) return showProblem(problem)
  const signedIn = config.oidc ? await signInOrSay(config.oidc) : undefined
  if (signedIn?.problem) return showProblem(signedIn.problem)
  const app = builtInApp(import.meta.env.VITE_APP_ADDRESS)
  createStudioApp({ modules: pages, app, server: config.api, session: signedIn?.session }).mount('#studio')
}

start().catch((error: Error) => showProblem(`The studio couldn’t start: ${error.message}`))
