import { type LibrarySharing, PATHS, type SignedInAs, ownerOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { accessIn } from '../access/access'
import { json } from '../answers'
import { UNSHARED } from '../access/libraryRole'
import { keptSharing, sharingProblem } from '../problems/sharing'
import { fieldOf } from '../problems/values'
import type { Router } from '../router'

export function accessRoutes(router: Router) {
  router.get(PATHS.me, async (_request, { person, access }) => {
    const { role, admin, roles } = accessIn(access)
    const me: SignedInAs = { ...(person && { person }), role, admin, roles }
    return json(me)
  })

  // A webview is shared as its library is.
  router.get(PATHS.access, async (_request, context) => {
    const library = ownerOf(await knownLibrary(context))
    return json({ access: (await context.store.sharing(library)) ?? UNSHARED })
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
