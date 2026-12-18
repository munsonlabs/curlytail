import vue from '@vitejs/plugin-vue'
import { SHARED_KEY, SHARED_MODULES } from '@curlytail/core/shared'

const SHARED = '\0shared:'

/**
 * Leaves Vue and Curlytail out of a build: each import of one becomes a lookup on the page that loads the build,
 * `globalThis.__curlytail.load(id)`. `syntheticNamedExports` lets Rollup read any name imported from it off what the
 * page answers, so the build needn't know them ahead.
 */
function sharedModules() {
  return {
    name: 'curlytail:shared-modules',
    enforce: 'pre',
    resolveId: (id) => (SHARED_MODULES.includes(id) ? `${SHARED}${id}` : undefined),
    load(id) {
      if (!id.startsWith(SHARED)) return undefined
      const shared = id.slice(SHARED.length)
      return { code: `export default await globalThis[${JSON.stringify(SHARED_KEY)}].load(${JSON.stringify(shared)})`, syntheticNamedExports: true }
    },
  }
}

// An alias that ran a shared module from source would take it before `sharedModules` could.
const isShared = ({ find }) => SHARED_MODULES.some((id) => (find instanceof RegExp ? find.test(id) : find === id))

/**
 * Vite's settings for the app's studio entry, built on its own into `outDir`: one ES module, `studio/index.js`, its
 * styles in one `style.css` if it has any, with the app's aliases but for the shared ones. Minified for a site, left
 * readable in development.
 */
export function studioEntryConfig({ root, entry, alias, outDir, mode }) {
  return {
    configFile: false,
    root,
    mode,
    logLevel: 'warn',
    publicDir: false,
    plugins: [vue(), sharedModules()],
    resolve: { alias: alias.filter((each) => !isShared(each)) },
    build: {
      outDir,
      emptyOutDir: true,
      minify: mode === 'production',
      cssCodeSplit: false,
      lib: { entry, formats: ['es'], fileName: () => 'index.js', cssFileName: 'style' },
    },
  }
}
