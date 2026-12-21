import { type ListedLibrary, PATHS, partOf } from '@curlytail/sdk/api'
import { ServerError, bodyOf, knownLibrary } from '@curlytail/sdk/server'
import { accessIn } from '../access/access'
import { librariesSeen, sharedFirstWith, sharedOnly } from '../access/libraryRole'
import { json } from '../answers'
import { isObject } from '../problems/values'
import type { Router } from '../router'
import { moduleStore } from '../store/moduleStore'
import type { RouteContext, ServerModule } from '../types/index'

async function modulesSay({ storage, store, access }: RouteContext, library: string, modules: readonly ServerModule[]) {
  const said = await Promise.all(
    modules.map(async (module) => [module.name, await module.summary?.(moduleStore(storage, store, module.name, access), library)] as const),
  )
  return Object.fromEntries(said.filter(([, part]) => part !== undefined))
}

async function summaryOf(context: RouteContext, library: ListedLibrary, modules: readonly ServerModule[]) {
  const { store } = context
  const [drafts, samples, vars, icons, parts, said] = await Promise.all([
    store.drafts(library.id),
    store.samples(library.id),
    store.theme(library.id),
    store.icons(library.id),
    store.parts(library.id),
    modulesSay(context, library.id, modules),
  ])
  return { ...library, drafts, samples: samples.list ?? [], look: { vars, icons }, parts, modules: said }
}

const NO_ONE_TO_SHARE_WITH =
  'Your sign-in carries no verified email or client, so a library you made would be shared with no one. Ask an admin to make it.'

const listedFor = ({ store, access }: RouteContext) => librariesSeen(store, accessIn(access))

export function libraryRoutes(router: Router, modules: readonly ServerModule[]) {
  router.get(PATHS.libraries, async (_request, context) => json({ libraries: await listedFor(context) }))

  router.get(PATHS.librarySummaries, async (_request, context) =>
    json({ libraries: await Promise.all((await listedFor(context)).map((library) => summaryOf(context, library, modules))) }),
  )

  // Shared with whoever made it, as its publisher, where there are roles: no one else sees it till they share it.
  router.post(PATHS.libraries, async (request, context) => {
    const access = accessIn(context.access)
    const maker = access.roles && sharedFirstWith(access)
    if (access.roles && !access.admin && !maker) throw new ServerError(NO_ONE_TO_SHARE_WITH, 403)
    const body = await bodyOf(request)
    const library = await context.store.create(isObject(body) ? body : {}, maker ? { shares: [{ who: maker, role: 'publisher' }] } : undefined)
    return json({ library }, 201)
  })

  // Only those whoever asks could bring back: a publisher's of each.
  router.get(PATHS.trash, async (_request, { store, access }) => {
    const trashed = await sharedOnly(await store.trashed(), async (id) => (await store.trashedSharing(id))?.sharing, accessIn(access))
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
