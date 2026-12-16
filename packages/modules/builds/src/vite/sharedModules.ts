import type { Plugin } from 'vite'
import { lookupsOnThePage } from './lookupsOnThePage'
import type { Shared } from './readShared'

// Left out of the bundle, then each import of one a lookup on the page: no module's names are read while it builds.
export function sharedModules(shared: Shared): Plugin {
  return {
    name: 'curlytail:shared-modules',
    enforce: 'pre',
    resolveId: (id) => (shared.ids.includes(id) ? { id, external: true } : undefined),
    renderChunk: (code) => lookupsOnThePage(code, shared),
  }
}
