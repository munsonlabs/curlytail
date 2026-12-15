import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from './vite.source.ts'

// Shipkit's pack options; never a list of them here.
const basePack = Array.isArray(base.pack) ? {} : (base.pack ?? {})

/** Each entry to `dist/` as `.mjs`, Vue and the repo's packages left for the app, its tests reading packages from source. */
export function curlytailLibrary(entry: Record<string, string>, { neverBundle = [] }: { neverBundle?: (string | RegExp)[] } = {}) {
  return {
    ...base,
    test: { ...base.test, alias: packagesFromSource },
    pack: {
      ...basePack,
      entry,
      deps: { ...basePack.deps, neverBundle: ['vue', /^@curlytail\//, /^@munsonlabs\//, ...neverBundle] },
    },
  }
}
