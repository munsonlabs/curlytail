// From its source: Node loads a Vite config, and Node can't read the .vue files the rest of core imports.
import { SHARED_KEY, SHARED_MODULES } from '../../../../../packages/core/src/sharedModules.js'

const SHARED = '\0shared:'

/**
 * Leaves Vue and Curlytail out of a build: each import of one becomes a lookup on the page that loads the build,
 * `globalThis.__curlytail.load(id)`. `syntheticNamedExports` lets Rollup read any name imported from it off what the
 * page answers, so the build needn't know them ahead.
 */
export function sharedModules() {
  return {
    name: 'stories:shared-modules',
    enforce: 'pre',
    resolveId: (id) => (SHARED_MODULES.includes(id) ? `${SHARED}${id}` : undefined),
    load(id) {
      if (!id.startsWith(SHARED)) return undefined
      const shared = id.slice(SHARED.length)
      return { code: `export default await globalThis[${JSON.stringify(SHARED_KEY)}].load(${JSON.stringify(shared)})`, syntheticNamedExports: true }
    },
  }
}
