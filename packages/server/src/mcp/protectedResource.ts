import { json } from '../answers'
import { PATHS } from '@curlytail/sdk/api'
import type { Router } from '../router'
import type { Auth } from '../types/index'

// Where a client that signs people in itself finds the provider (RFC 9728), as a 401 points it here. The resource is
// the address the metadata was asked of, as the RFC holds a client to: the API's at the root, `/mcp/<library>` under
// it. Open to anyone, as it says nothing the provider doesn't.
export function protectedResourceRoutes(router: Router, auth: Auth) {
  const answer = async (request: Request, { env = {} }: { env?: Record<string, any> }) => {
    const signInAt = auth.signInAt?.(env)
    if (!signInAt) return json({ error: 'This API takes no provider’s tokens.' }, 404)
    const { origin, pathname } = new URL(request.url)
    return json({
      resource: `${origin}${pathname.slice(PATHS.protectedResource.length)}`,
      authorization_servers: [signInAt.issuer],
      bearer_methods_supported: ['header'],
      resource_name: 'Curlytail studio',
    })
  }
  router.get(PATHS.protectedResource, answer)
  router.get(PATHS.protectedResourceOf, answer)
}
