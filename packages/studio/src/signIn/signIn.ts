import { type INavigator, type User, UserManager, WebStorageStateStore } from 'oidc-client-ts'
import type { Session, SignedIn, SignInOptions } from '../types'

// Sent to the provider and back here, so the page it came from opens again once it's signed in.
const hereNow = () => `${location.pathname}${location.search}${location.hash}`

const isCallback = (address: string) => {
  const params = new URL(address).searchParams
  return params.has('state') && (params.has('code') || params.has('error'))
}

// The browser's own, unless a test watches where it's sent.
function navigatorTo(navigate: (address: string) => void): INavigator {
  return {
    prepare: async () => ({
      navigate: async ({ url }) => {
        navigate(url)
        return new Promise<never>(() => {})
      },
      close: () => {},
    }),
    callback: async () => {},
  }
}

function managerFor(
  { issuer, clientId, audience, audienceParameter = 'resource', scope, redirectUri, renewBefore = 60 }: SignInOptions,
  navigate?: (address: string) => void,
) {
  const audienceParams = audience ? { [audienceParameter]: audience } : undefined
  const settings = {
    authority: issuer,
    client_id: clientId,
    redirect_uri: redirectUri ?? `${location.origin}/`,
    post_logout_redirect_uri: redirectUri ?? `${location.origin}/`,
    scope: scope ?? 'openid email profile offline_access',
    // A refresh token renews it, so no page of the provider's is framed in the studio's.
    automaticSilentRenew: true,
    accessTokenExpiringNotificationTimeInSeconds: renewBefore,
    extraQueryParams: audienceParams,
    extraTokenParams: audienceParams,
    userStore: new WebStorageStateStore({ store: sessionStorage }),
  }
  return new UserManager(settings, navigate && navigatorTo(navigate))
}

// Never answers: the page goes to the provider, and comes back to sign in again from the start.
async function sendToProvider(manager: UserManager): Promise<never> {
  await manager.signinRedirect({ state: hereNow() })
  return new Promise<never>(() => {})
}

// Back at the page it was sent from, with the provider's answer gone from the address, so a reload never reads it again.
const leaveCallback = (sentFrom: unknown) => history.replaceState(history.state, '', typeof sentFrom === 'string' ? sentFrom : '/')

// A provider's refusal (access denied, a code used already) is said, never sent back to be refused again.
async function backFromProvider(manager: UserManager): Promise<{ user: User } | { problem: string }> {
  try {
    const user = await manager.signinRedirectCallback(location.href)
    leaveCallback(user.state)
    return { user }
  } catch (error) {
    leaveCallback((error as { state?: unknown }).state)
    return { problem: `Signing in didn’t work: ${(error as Error).message}` }
  }
}

async function keptUser(manager: UserManager): Promise<User | null> {
  const kept = await manager.getUser()
  if (kept && !kept.expired) return kept
  return kept?.refresh_token ? manager.signinSilent().catch(() => null) : null
}

/**
 * Signs a person in with any standard OIDC provider before the studio reads anything: the code flow with PKCE, sent to
 * the provider and back when there's no one signed in here, the token renewed before it runs out. Answers the
 * session the studio sends its server, or the problem when the provider refused.
 */
export async function signIn(options: SignInOptions, { navigate }: { navigate?: (address: string) => void } = {}): Promise<SignedIn> {
  if (!options.issuer || !options.clientId) throw new Error('[curlytail] signIn needs the provider’s issuer and the studio’s clientId.')
  const manager = managerFor(options, navigate)
  if (isCallback(location.href)) {
    const answer = await backFromProvider(manager)
    return 'problem' in answer ? answer : { session: sessionOf(manager, answer.user) }
  }
  const user = await keptUser(manager).catch(() => null)
  return user ? { session: sessionOf(manager, user) } : sendToProvider(manager)
}

function sessionOf(manager: UserManager, user: User): Session {
  let current: User = user
  manager.events.addUserLoaded((renewed) => {
    current = renewed
  })
  // Requests refused together send the page to the provider once.
  let leaving: Promise<void> | undefined

  return {
    person: () => [current.profile.email, current.profile.preferred_username, current.profile.name].find((name) => typeof name === 'string') ?? '',
    headers: () => ({ Authorization: `Bearer ${current.access_token}` }),
    signInAgain: () => (leaving ??= manager.removeUser().then(() => sendToProvider(manager))),
    signOut: async () => {
      const idTokenHint = current.id_token
      await manager.removeUser()
      // A provider with no end-session endpoint keeps its own sign-in; the studio's is gone, so it's back to the provider.
      await manager.signoutRedirect({ id_token_hint: idTokenHint }).catch(() => sendToProvider(manager))
    },
  }
}
