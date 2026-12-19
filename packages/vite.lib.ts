import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from './vite.source.ts'

// Shipkit's pack options; never a list of them here.
const basePack = Array.isArray(base.pack) ? {} : (base.pack ?? {})

/** Each entry to `dist/` as `.mjs`, Vue and the repo's packages left for the app, its tests reading packages from source. */
// `bundled`: a private package of the repo's a public one uses, carried in its build, as npm has nothing to install.
export function curlytailLibrary(
  entry: Record<string, string>,
  { neverBundle = [], bundled = [] }: { neverBundle?: (string | RegExp)[]; bundled?: string[] } = {},
) {
  const leftOut = ['vue', /^@curlytail\//, /^@munsonlabs\//, ...neverBundle]
  const isBundled = (id: string) => bundled.some((name) => id === name || id.startsWith(`${name}/`))
  return {
    ...base,
    // A spec's first test pays for importing what it mounts (the editor's, a whole studio), which under load passes 5s.
    // A poll that points or types each try waits on the browser, which under load can take longer than the 1s default.
    test: { ...base.test, alias: packagesFromSource, testTimeout: 15_000, expect: { poll: { timeout: 5000 } } },
    pack: {
      ...basePack,
      entry,
      // From its source, so it's carried in whether or not it's been built.
      alias: Object.fromEntries(bundled.map((name) => [name, packagesFromSource.find(({ find }) => find.test(name))!.replacement])),
      deps: {
        ...basePack.deps,
        neverBundle: (id: string) => !isBundled(id) && leftOut.some((rule) => (typeof rule === 'string' ? id === rule : rule.test(id))),
      },
    },
  }
}
