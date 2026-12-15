import { join, resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { build } from 'vite'
import { SHARED_MODULES } from '../../../../../packages/core/src/sharedModules.js'
import { writeAppJson } from './appJson.js'
import { sharedModules } from './sharedModules.js'

// An alias that ran a shared module from source would take it before `sharedModules` could.
const isShared = ({ find }) => SHARED_MODULES.some((id) => (find instanceof RegExp ? find.test(id) : find === id))

/**
 * Vite's plugin that installs the kit beside the app it builds, in `curlytail/`: once the app is built, the kit's
 * studio entry (`entry`, whose default export is `{ kit, samples, widgets }`) built on its own, Vue and Curlytail left
 * out, then `app.json` saying what's there. `alias` is how the app's build finds its packages.
 */
export function installApp({ id, name, entry, alias = [] }) {
  let root = ''
  let outDir = ''
  return {
    name: 'stories:install-app',
    apply: 'build',
    configResolved(config) {
      root = config.root
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle: {
      sequential: true,
      async handler() {
        const folder = join(outDir, 'curlytail')
        await build({
          configFile: false,
          root,
          logLevel: 'warn',
          publicDir: false,
          plugins: [vue(), sharedModules()],
          resolve: { alias: alias.filter((each) => !isShared(each)) },
          build: {
            outDir: join(folder, 'studio'),
            emptyOutDir: true,
            cssCodeSplit: false,
            lib: { entry, formats: ['es'], fileName: () => 'index.js', cssFileName: 'style' },
          },
        })
        const { version } = writeAppJson(folder, { id, name })
        console.log(`${name} ${version} installed at /curlytail/`)
      },
    },
  }
}
