import { resolve } from 'node:path'
import { defineConfig } from 'vite-plus'
import type { UserConfig } from 'vite-plus'
import { configFolder } from '../utils/folder.ts'
import { getPackageBase } from '../utils/package.ts'
import { getFormattedVersion } from '../utils/version.ts'
import { buildFor, fmt, lint, packFor, plugins, sourceResolve, testFor } from './vue/index.ts'

const gitVersion = getFormattedVersion()

/**
 * The config for the Vue package or app whose `vite.config` is at `configUrl` (its `import.meta.url`), every path
 * from that folder, so it builds and tests the same from any folder; without it, from the shell's folder. The
 * workspace's own packages are read from their source (`sourceResolve`): `source` names another condition, or `false`.
 */
export function vueConfig(configUrl?: string | URL, { source }: { source?: string | false } = {}): UserConfig {
  const folder = configFolder(configUrl)
  const fromSource = sourceResolve(source)
  return defineConfig({
    // Vite's own default otherwise, which a Vitest project sets to its config's folder.
    root: configUrl ? folder : undefined,
    base: getPackageBase(folder),
    plugins,
    pack: packFor(folder),
    build: buildFor(folder),
    lint,
    fmt,
    test: testFor(folder),
    define: { 'import.meta.env.VITE_GIT_VERSION': JSON.stringify(gitVersion) },
    ...fromSource,
    resolve: {
      ...fromSource.resolve,
      alias: { '@': resolve(folder, 'src'), '@test': resolve(folder, 'test') },
    },
  })
}

const config: UserConfig = vueConfig()

export default config
