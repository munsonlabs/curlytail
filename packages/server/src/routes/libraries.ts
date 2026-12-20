import { PATHS, partOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { accessOf } from '../access/access'
import { sharedFirstWith, sharedOnly } from '../access/libraryRole'
import { json } from '../answers'
import { isObject } from '../problems/values'
import type { Router } from '../router'
import type { Store } from '../store/index'
import { moduleStore } from '../store/moduleStore'
import type { Access, ListedLibrary, RouteContext, ServerModule, Storage } from '../types/index'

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

// Every route behind the lock is given its access; with none, as a test's handler is called, everything is allowed.
const accessIn = ({ access }: Pick<RouteContext, 'access'>): Access => access ?? accessOf(true)

const listedFor = async ({ store, access }: RouteContext) => sharedOnly(await store.list(), store.access, accessIn({ access }))

export function libraryRoutes(router: Router, modules: readonly ServerModule[] = []) {
  router.get(PATHS.libraries, async (_request, context) => json({ libraries: await listedFor(context) }))

  router.get(PATHS.librarySummaries, async (_request, context) =>
    json({ libraries: await Promise.all((await listedFor(context)).map((library) => summaryOf(context.storage, context.store, library, modules))) }),
  )

  // Shared with whoever made it, as its publisher, where there are roles: no one else sees it till they share it.
  router.post(PATHS.libraries, async (request, { store, access }) => {
    const body = await bodyOf(request)
    const library = await store.create(isObject(body) ? body : {})
    const maker = access?.on && sharedFirstWith(access)
    if (maker) await store.saveAccess(library.id, { shares: [{ who: maker, role: 'publisher' }] })
    return json({ library }, 201)
  })

  // Only those whoever asks could bring back: a publisher's of each.
  router.get(PATHS.trash, async (_request, { store, access }) => {
    const trashed = await sharedOnly(await store.trashed(), async (id) => (await store.trashedAccess(id))?.access, accessIn({ access }))
    return json({ libraries: trashed.filter((library) => !library.role || library.role === 'publisher') })
  })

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
