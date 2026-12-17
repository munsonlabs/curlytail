import { PATHS } from '@curlytail/sdk/api'
import { ServerError, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers.js'

/** A library's snapshots, newest first, one of them, and one made the drafts again. */
export function historyRoutes(router) {
  router.get(PATHS.history, async (_request, context) => json({ history: await context.store.history(await knownLibrary(context)) }))

  router.get(PATHS.historyEntry, async (_request, context) => {
    const snapshot = await context.store.historyEntry(await knownLibrary(context), context.params.entry)
    if (!snapshot) throw new ServerError(`No snapshot ${context.params.entry} of this library.`, 404)
    return json({ snapshot })
  })

  router.post(PATHS.restoreHistory, async (_request, context) =>
    json(await context.store.restoreHistory(await knownLibrary(context), context.params.entry)),
  )
}
