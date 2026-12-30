import { vueConfig } from '@munsonlabs/shipkit/vite/vue.config'

const base = vueConfig()

// Shipkit's pack options, as an object: never a list of them, nor a function making them, here.
const basePack = base.pack && typeof base.pack === 'object' && !Array.isArray(base.pack) ? base.pack : {}
const baseOutput = typeof basePack.outputOptions === 'object' ? basePack.outputOptions : {}

/** Each entry to `dist/` as `.mjs`, Vue and the repo's packages left for the app, its tests reading packages from source. */
export function curlytailLibrary(entry: Record<string, string>, { neverBundle = [] }: { neverBundle?: (string | RegExp)[] } = {}) {
  return {
    ...base,
    // A spec's first test pays for importing what it mounts (the editor's, a whole studio), which under load passes 5s.
    // A poll that points or types each try waits on the browser, which under load can take longer than the 1s default.
    test: { ...base.test, testTimeout: 15_000, expect: { poll: { timeout: 5000 } } },
    pack: {
      ...basePack,
      entry,
      deps: { ...basePack.deps, neverBundle: ['vue', /^@curlytail\//, /^@munsonlabs\//, ...neverBundle] },
      // Chunks name what they share in a letter, as before vite-plus 1.12's pack stopped: no declaration file augments a module.
      outputOptions: { ...baseOutput, minifyInternalExports: true },
    },
  }
}
