import { SHARED_KEY } from './sharedModules.js'

export { SHARED_KEY, SHARED_MODULES } from './sharedModules.js'

// A second Vue or a second Curlytail on a page draws nothing: components and what they provide belong to the copy that made them.
const SHARED_LOADERS = {
  vue: () => import('vue'),
  '@curlytail/core': () => import('@curlytail/core'),
  '@curlytail/core/editing': () => import('@curlytail/core/editing'),
  '@curlytail/core/layout': () => import('@curlytail/core/layout'),
}

const loadShared = (id) => SHARED_LOADERS[id]?.() ?? Promise.reject(new Error(`[curlytail] ${id} isn't shared with code built without it.`))

/** Puts this page's own Vue and Curlytail where a build made without them finds them. The first copy to call it is the one shared. */
export function shareModules() {
  globalThis[SHARED_KEY] ??= { load: loadShared }
}
