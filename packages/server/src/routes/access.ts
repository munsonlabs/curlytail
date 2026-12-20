import { PATHS, type SignedInAs } from '@curlytail/sdk/api'
import { json } from '../answers'
import type { Router } from '../router'

export function accessRoutes(router: Router) {
  router.get(PATHS.me, async (_request, { person, access }) => {
    const me: SignedInAs = { ...(person && { person }), role: access?.role ?? 'publisher', admin: access?.admin ?? true, roles: !!access?.on }
    return json(me)
  })
}
