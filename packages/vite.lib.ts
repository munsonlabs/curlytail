import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from './vite.source.ts'

// Shipkit's pack options; never a list of them here.
const basePack = Array.isArray(base.pack) ? {} : (base.pack ?? {})

/** Each entry to `dist/` as `.mjs`, Vue and the repo's packages left for the app, its tests reading packages from source. */
export function curlytailLibrary(entry: Record<string, string>, { neverBundle = [] }: { neverBundle?: (string | RegExp)[] } = {}) {
  return {
    ...base,
    // A spec's first test pays for importing what it mounts (the editor's, a whole studio), which under load passes 5s.
    // A poll that points or types each try waits on the browser, which under load can take longer than the 1s default.
    test: { ...base.test, alias: packagesFromSource, testTimeout: 15_000, expect: { poll: { timeout: 5000 } } },
    pack: {
      ...basePack,
      entry,
      deps: { ...basePack.deps, neverBundle: ['vue', /^@curlytail\//, /^@munsonlabs\//, ...neverBundle] },
    },
  }
}
