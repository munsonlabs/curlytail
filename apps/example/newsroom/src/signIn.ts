import { computed, shallowRef } from 'vue'
import { type User, UserManager, WebStorageStateStore } from 'oidc-client-ts'
import type { SignInOptions } from '@curlytail/studio'

// Where the provider sends the browser back, with a code for a token.
export const SIGNED_IN_PATH = '/signed-in'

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
  manager.events.addUserLoaded((loaded) => void (user.value = loaded))
  manager.events.addUserUnloaded(() => void (user.value = null))

  /** Who's signed in: back from the provider, answering the page it was asked from, or kept from before. */
  async function restore(): Promise<string | undefined> {
    if (location.pathname === SIGNED_IN_PATH) {
      const back = await manager.signinRedirectCallback().catch(() => null)
      user.value = back
      return typeof back?.state === 'string' ? back.state : '/'
    }
    const kept = await manager.getUser()
    user.value = kept && !kept.expired ? kept : null
  }

  return {
    person: computed(() => user.value?.profile.email ?? ''),
    signedIn: computed(() => !!user.value),
    restore,
    signIn: (path: string) => manager.signinRedirect({ state: path }),
    signOut: () => manager.signoutRedirect({ id_token_hint: user.value?.id_token }),
    headers: (): Record<string, string> => (user.value ? { Authorization: `Bearer ${user.value.access_token}` } : {}),
  }
}

export type NewsroomSignIn = ReturnType<typeof newsroomSignIn>
