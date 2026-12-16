import { PATHS, partOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import { isObject } from '../problems/values'
import type { Router } from '../router'
import type { Store } from '../store/index'
import type { ListedLibrary } from '../types/index'

// All the studio's home page draws of a library at once: its drafts, the samples to draw a cover with, and its look.
async function summaryOf(store: Store, library: ListedLibrary) {
  const [drafts, samples, vars, icons] = await Promise.all([
    store.drafts(library.id),
    store.samples(library.id),
    store.theme(library.id),
    store.icons(library.id),
  ])
  return { ...library, drafts, samples: samples.list ?? [], look: { vars, icons } }
}

export function libraryRoutes(router: Router) {
  router.get(PATHS.libraries, async (_request, { store }) => json({ libraries: await store.list() }))

  router.get(PATHS.librarySummaries, async (_request, { store }) =>
    json({ libraries: await Promise.all((await store.list()).map((library) => summaryOf(store, library))) }),
  )

  router.post(PATHS.libraries, async (request, { store }) => {
    const body = await bodyOf(request)
    return json({ library: await store.create(isObject(body) ? body : {}) }, 201)
  })

  router.get(PATHS.trash, async (_request, { store }) => json({ libraries: await store.trashed() }))

  router.post(PATHS.restoreLibrary, async (_request, { store, params }) => json({ library: await store.restore(params.library) }))

  router.delete(PATHS.library, async (_request, context) => {
    const library = await knownLibrary(context)
    if (partOf(library)) throw new ServerError(`A webview goes with its library: delete ${partOf(library)!.owner}.`)
    await context.store.remove(library)
    return json({ removed: library })
  })
}
