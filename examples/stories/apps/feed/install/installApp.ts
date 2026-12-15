import { join, resolve } from 'node:path'
import vue from '@vitejs/plugin-vue'
import { build } from 'vite'
import type { Alias, InlineConfig, Plugin } from 'vite'
import { SHARED_MODULES } from '../../../../../packages/core/src/sharedModules.ts'
import { writeAppJson } from './appJson'
import { sharedModules } from './sharedModules'

export interface InstallOptions {
  id: string
  name: string
  entry: string
  alias: Alias[]
  at?: string
}

const isShared = (alias: Alias) => SHARED_MODULES.some((id) => (alias.find instanceof RegExp ? alias.find.test(id) : alias.find === id))

/** One ES module and its stylesheet; an alias that ran a shared module from source would take it before `sharedModules` could. */
function studioEntryBuild({ entry, alias }: InstallOptions, root: string, outDir: string): InlineConfig {
  return {
    configFile: false,
    root,
    mode: 'production',
    logLevel: 'warn',
    publicDir: false,
    plugins: [vue(), sharedModules({ root, plugins: [vue()], resolve: { alias } })],
    resolve: { alias: alias.filter((each) => !isShared(each)) },
    // A library build leaves `process.env.NODE_ENV` as it is, and a browser has no `process`.
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    build: {
      outDir,
      emptyOutDir: true,
      minify: true,
      cssCodeSplit: false,
      lib: { entry, formats: ['es'], fileName: () => 'index.js', cssFileName: 'style' },
      rollupOptions: { output: { chunkFileNames: 'chunks/[name]-[hash].js' } },
    },
  }
}

export function installApp(options: InstallOptions): Plugin {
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
        const folder = join(outDir, options.at ?? 'curlytail')
        await build(studioEntryBuild(options, root, join(folder, 'studio')))
        const { version } = await writeAppJson(folder, options)
        this.info(`${options.name} ${version} installed at /${options.at ?? 'curlytail'}/`)
      },
    },
  }
}
