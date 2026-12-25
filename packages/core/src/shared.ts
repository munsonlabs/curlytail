import { OPTIONAL_MODULES, type OptionalModule, SHARED_KEY, type SharedModule } from './sharedModules'
import { offerOptional, optionalLoader } from './sharedOptional'

export { OPTIONAL_MODULES, SHARED_KEY, SHARED_MODULES } from './sharedModules'

// A second Vue or a second Curlytail on a page draws nothing: components and what they provide belong to the copy that made them.
const SHARED_LOADERS: Record<Exclude<SharedModule, OptionalModule>, () => Promise<object>> = {
  vue: () => import('vue'),
  '@curlytail/core': () => import('@curlytail/core'),
  '@curlytail/core/editing': () => import('@curlytail/core/editing'),
  '@curlytail/core/definitions': () => import('@curlytail/core/definitions'),
  '@curlytail/core/layout': () => import('@curlytail/core/layout'),
  '@curlytail/core/extensions': () => import('@curlytail/core/extensions'),
  '@curlytail/core/embeds': () => import('@curlytail/core/embeds'),
  '@curlytail/core/forms': () => import('@curlytail/core/forms'),
  '@curlytail/core/carousel': () => import('@curlytail/core/carousel'),
  '@curlytail/core/starter': () => import('@curlytail/core/starter'),
  '@curlytail/core/element': () => import('@curlytail/core/element'),
}

function loadShared(id: string): Promise<object> {
  const load = SHARED_LOADERS[id as keyof typeof SHARED_LOADERS] ?? optionalLoader(id)
  if (load) return load()
  const optional = (OPTIONAL_MODULES as readonly string[]).includes(id)
  return Promise.reject(
    new Error(
      optional
        ? `[curlytail] ${id} isn't on this page: the app never loads it, or its studio entry didn't offer it (shareModules).`
        : `[curlytail] ${id} isn't shared with code built without it.`,
    ),
  )
}

/**
 * The first copy to call it is the one every build made without them uses. An entry that needs an optional peer is
 * shared once the page loads it, or where `optional` says how to.
 */
export function shareModules(optional: Partial<Record<OptionalModule, () => Promise<object>>> = {}): void {
  for (const [id, load] of Object.entries(optional)) offerOptional(id, load)
  const page = globalThis as typeof globalThis & { [SHARED_KEY]?: { load: typeof loadShared } }
  page[SHARED_KEY] ??= { load: loadShared }
}
