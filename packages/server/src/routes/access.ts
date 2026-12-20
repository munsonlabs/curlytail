import { type LibraryAccess, PATHS, type SignedInAs, ownerOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import { accessProblem, keptAccess } from '../problems/access'
import { fieldOf } from '../problems/values'
import type { Router } from '../router'

// A library made before it was shared with anyone is shared with nobody: only the admins see it.
const NOBODY: LibraryAccess = { shares: [] }

export function accessRoutes(router: Router) {
  router.get(PATHS.me, async (_request, { person, access }) => {
    const me: SignedInAs = { ...(person && { person }), role: access?.role ?? 'publisher', admin: access?.admin ?? true, roles: !!access?.on }
    return json(me)
  })

  // A webview is shared as its library is.
  router.get(PATHS.access, async (_request, context) => {
    const library = ownerOf(await knownLibrary(context))
    return json({ access: (await context.store.access(library)) ?? NOBODY })
  })

  router.put(
    PATHS.access,
    async (request, context) => {
      const library = ownerOf(await knownLibrary(context))
      const sent = fieldOf(await bodyOf(request), 'access')
      const problem = sharingProblem(sent)
      if (problem) throw new ServerError(problem)
      const sharing = keptSharing(sent as LibrarySharing)
      await context.store.saveSharing(library, sharing)
      return json({ access: sharing })
    },
    'publisher',
  )
}
