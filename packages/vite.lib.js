import base from '@munsonlabs/shipkit/vite/vue.config'
import { packagesFromSource } from './vite.source.js'

// One build's options (shipkit's is never a list of them).
const basePack = Array.isArray(base.pack) ? {} : (base.pack ?? {})

/** `test/**\/*.spec.ts` as this repo writes its specs: `test/**\/*.spec.js`. @param {string[] | undefined} globs */
const asJavaScript = (globs) => globs?.map((glob) => glob.replace(/\.spec\.ts$/, '.spec.js'))

/**
 * Shipkit's tests (`base.test`), for this repo's JavaScript. A package with a `test/browser/` folder gets shipkit's two
 * projects, a unit one in happy-dom and a browser one (real Chromium and WebKit), each looking for `.spec.ts`: here they
 * look for `.spec.js`.
 * @param {any} test
 */
export function javascriptTests(test) {
  if (!test?.projects) return test
  return {
    ...test,
    projects: test.projects.map((project) => ({
      ...project,
      plugins: [],
      test: { ...project.test, include: asJavaScript(project.test.include) },
    })),
  }
}

/**
 * The build for a Curlytail package: each entry written to `dist/` as `.mjs`, Vue and the repo's packages left for the
 * app, and its tests reading every package from source.
 * @param {Record<string, string>} entry @param {{ neverBundle?: (string | RegExp)[] }} [options]
 */
export function curlytailLibrary(entry, { neverBundle = [] } = {}) {
  return {
    ...base,
    test: { ...javascriptTests(base.test), alias: packagesFromSource },
    pack: {
      ...basePack,
      dts: false,
      entry,
      deps: { ...basePack.deps, neverBundle: ['vue', /^@curlytail\//, /^@munsonlabs\//, ...neverBundle] },
    },
  }
}
