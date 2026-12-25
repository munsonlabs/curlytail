import vue from '@vitejs/plugin-vue'
import type { Alias, InlineConfig } from 'vite'
import type { Shared } from './readShared'
import type { Resolving } from './resolving'
import { sharedModules } from './sharedModules'

export interface StudioEntryBuild {
  root: string
  entry: string
  resolving: Resolving
  outDir: string
  mode: 'production' | 'development'
}

const sharedBy = (shared: Shared) => (alias: Alias) =>
  shared.ids.some((id) => (alias.find instanceof RegExp ? alias.find.test(id) : alias.find === id))

// An alias that ran a shared module from source would take it before `sharedModules` could.
export function studioEntryConfig({ root, entry, resolving, outDir, mode }: StudioEntryBuild, shared: Shared): InlineConfig {
  const isShared = sharedBy(shared)
  return {
    configFile: false,
    root,
    mode,
    logLevel: 'warn',
    publicDir: false,
    plugins: [vue(), sharedModules(shared)],
    resolve: { alias: resolving.alias.filter((each) => !isShared(each)), conditions: resolving.conditions },
    // A library build leaves `process.env.NODE_ENV` as it is, and a browser has no `process`.
    define: { 'process.env.NODE_ENV': JSON.stringify(mode) },
    build: {
      outDir,
      emptyOutDir: true,
      minify: mode === 'production',
      cssCodeSplit: false,
      lib: { entry, formats: ['es'], fileName: () => 'index.js', cssFileName: 'style' },
      // The app's folder, not the shell's: the paths the build writes into it are from there, wherever it's run.
      rollupOptions: { cwd: root, output: { chunkFileNames: 'chunks/[name]-[hash].js' } },
    },
  }
}
