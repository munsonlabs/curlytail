import { PATHS } from '@curlytail/sdk/api'
import { bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers.js'

/** The libraries: listed, made, deleted to the trash, the trash, and one brought back from it. */
export function libraryRoutes(router) {
  router.get(PATHS.libraries, async (_request, { store }) => json({ libraries: await store.list() }))

  router.post(PATHS.libraries, async (request, { store }) => json({ library: await store.create(await bodyOf(request)) }, 201))

  router.get(PATHS.trash, async (_request, { store }) => json({ libraries: await store.trashed() }))

  router.post(PATHS.restoreLibrary, async (_request, { store, params }) => json({ library: await store.restore(params.library) }))

  router.delete(PATHS.library, async (_request, context) => {
    const library = await knownLibrary(context)
    await context.store.remove(library)
    return json({ removed: library })
  })
}
