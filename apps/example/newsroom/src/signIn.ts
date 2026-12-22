import { computed, shallowRef } from 'vue'
import { type User, UserManager, WebStorageStateStore } from 'oidc-client-ts'
import type { SignInOptions } from '@curlytail/studio'

// Where the provider sends the browser back, with a code for a token.
const SIGNED_IN_PATH = '/signed-in'

/**
 * The newsroom's own sign-in, any standard OIDC provider's code flow with PKCE (`oidc-client-ts`): its token, for the
 * API it's asked for (`audience`), is what the studio sends.
 */
export function newsroomSignIn({ issuer, clientId, audience }: SignInOptions) {
  const forTheApi = audience ? { resource: audience } : undefined
  const manager = new UserManager({
    authority: issuer,
    client_id: clientId,
    redirect_uri: `${location.origin}${SIGNED_IN_PATH}`,
    post_logout_redirect_uri: `${location.origin}/`,
    scope: 'openid email offline_access',
    automaticSilentRenew: true,
    extraQueryParams: forTheApi,
    extraTokenParams: forTheApi,
    userStore: new WebStorageStateStore({ store: sessionStorage }),
  })
  const user = shallowRef<User | null>(null)
  const problem = shallowRef('')
  manager.events.addUserLoaded((loaded) => void (user.value = loaded))
  manager.events.addUserUnloaded(() => void (user.value = null))

  /**
   * Who's signed in: back from the provider, answering the page it was asked from, or kept from before. A provider's
   * refusal (access denied, a code used already) is kept as the problem and answers home, which no one need sign in to,
   * so it's never sent back to be refused again.
   */
  async function restore(): Promise<string | undefined> {
    if (location.pathname === SIGNED_IN_PATH) {
      try {
        user.value = await manager.signinRedirectCallback()
        return typeof user.value.state === 'string' ? user.value.state : '/'
      } catch (error) {
        problem.value = `Signing in didn’t work: ${(error as Error).message}`
        return '/'
      }
    }
    const kept = await manager.getUser()
    user.value = kept && !kept.expired ? kept : null
  }

  // The provider's settings are fetched before the browser is sent to it, so a mistyped issuer, a provider that's down
  // or one refusing this page's origin rejects here.
  async function signIn(path: string) {
    try {
      await manager.signinRedirect({ state: path })
    } catch (error) {
      problem.value =
        `Signing in couldn’t start: ${issuer} didn’t answer with its OIDC settings (${(error as Error).message}). ` +
        `Check that studio.json’s oidc.issuer is the provider’s issuer, that the provider is up, and that it allows this page’s address.`
    }
  }

  return {
    person: computed(() => user.value?.profile.email ?? ''),
    signedIn: computed(() => !!user.value),
    problem: computed(() => problem.value),
    restore,
    signIn,
    signOut: () => manager.signoutRedirect({ id_token_hint: user.value?.id_token }),
    headers: (): Record<string, string> => (user.value ? { Authorization: `Bearer ${user.value.access_token}` } : {}),
  }
}

export type NewsroomSignIn = ReturnType<typeof newsroomSignIn>
