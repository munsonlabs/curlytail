import { PATHS } from '@curlytail/sdk/api'
import { ServerError, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import type { Router } from '../router'

// Snapshots of a library's drafts, look and layouts as they were saved, newest first, and one made the drafts again.
export function historyRoutes(router: Router) {
  router.get(PATHS.history, async (_request, context) => json({ history: await context.store.history(await knownLibrary(context)) }))

  router.get(PATHS.snapshot, async (_request, context) => {
    const snapshot = await context.store.snapshot(await knownLibrary(context), context.params.snapshot)
    if (!snapshot) throw new ServerError(`No snapshot ${context.params.snapshot} of this library.`, 404)
    return json({ snapshot })
  })

  router.post(PATHS.restoreHistory, async (_request, context) =>
    json(await context.store.restoreHistory(await knownLibrary(context), context.params.snapshot)),
  )
}
