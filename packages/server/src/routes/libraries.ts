import { PATHS, partOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { json } from '../answers'
import { isObject } from '../problems/values'
import type { Router } from '../router'
import type { Store } from '../store/index'
import { moduleStore } from '../store/moduleStore'
import type { ListedLibrary, ServerModule, Storage } from '../types/index'

async function modulesSay(storage: Storage, store: Store, library: string, modules: readonly ServerModule[]) {
  const said = await Promise.all(
    modules.map(async (module) => [module.name, await module.summary?.(moduleStore(storage, store, module.name), library)] as const),
  )
  return Object.fromEntries(said.filter(([, part]) => part !== undefined))
}

async function summaryOf(storage: Storage, store: Store, library: ListedLibrary, modules: readonly ServerModule[]) {
  const [drafts, samples, vars, icons, parts, said] = await Promise.all([
    store.drafts(library.id),
    store.samples(library.id),
    store.theme(library.id),
    store.icons(library.id),
    store.parts(library.id),
    modulesSay(storage, store, library.id, modules),
  ])
  return { ...library, drafts, samples: samples.list ?? [], look: { vars, icons }, parts, modules: said }
}

export function libraryRoutes(router: Router, modules: readonly ServerModule[] = []) {
  router.get(PATHS.libraries, async (_request, { store }) => json({ libraries: await store.list() }))

  router.get(PATHS.librarySummaries, async (_request, { storage, store }) =>
    json({ libraries: await Promise.all((await store.list()).map((library) => summaryOf(storage, store, library, modules))) }),
  )

  router.post(PATHS.libraries, async (request, { store }) => {
    const body = await bodyOf(request)
    return json({ library: await store.create(isObject(body) ? body : {}) }, 201)
  })

  router.get(PATHS.trash, async (_request, { store }) => json({ libraries: await store.trashed() }))

  router.post(PATHS.restoreLibrary, async (_request, { store, params }) => json({ library: await store.restore(params.library) }), 'publisher')

  router.delete(
    PATHS.library,
    async (_request, context) => {
      const library = await knownLibrary(context)
      if (partOf(library)) throw new ServerError(`A webview goes with its library: delete ${partOf(library)!.owner}.`)
      await context.store.remove(library)
      return json({ removed: library })
    },
    'publisher',
  )
}
