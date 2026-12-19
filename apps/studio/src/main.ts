import '@curlytail/pegboard/style.css'
import { addLucideIcons, lucideFromCdn } from '@curlytail/pegboard'
import { builtInApp } from '@curlytail/builds/studio'
import { createStudioApp, signIn } from '@curlytail/studio'
import { studioModules } from './modules'

const { VITE_OIDC_ISSUER: issuer, VITE_OIDC_CLIENT_ID: clientId, VITE_OIDC_AUDIENCE: audience } = import.meta.env

// The icons the studio names are built in by the packages that name them; any other (a module's, a kit's) is fetched.
addLucideIcons(lucideFromCdn('0.469.0'))

// Signed in first when it's built with a provider, as nothing on its server answers anyone else; with none, as on this
// machine, nobody is.
async function start() {
  const audienceParameter = import.meta.env.VITE_OIDC_AUDIENCE_PARAMETER || undefined
  const scope = import.meta.env.VITE_OIDC_SCOPE || undefined
  const session = issuer && clientId ? await signIn({ issuer, clientId, audience, audienceParameter, scope }) : undefined
  // A library edits with the app it names (Settings → Apps); one naming none, with the app built in, when there is one.
  const app = builtInApp(import.meta.env.VITE_APP_ADDRESS)
  // Its server at an address of its own, when it's built with one; else the page's own, as Pages serves both.
  const server = import.meta.env.VITE_STUDIO_API || undefined
  createStudioApp({ modules: studioModules, app, server, session }).mount('#studio')
}

void start()
