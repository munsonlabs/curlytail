#!/usr/bin/env node
/**
 * Builds the stories feed as it's deployed, with its kit installed beside it: through the feed's own `vite.config.ts`
 * when it has one, as your repo's does, with the tree's own `vp`; else with the feed's plugin, the `install/installApp`
 * you write in chapter 13 or the builds module's `curlytail()`, added to a build of the tutorial's.
 *
 *   node scripts/build.js workspace <folder>                   your feed, built into <folder>
 *   node scripts/build.js solutions/m13 <folder> <published>   reading its widgets from <published> (VITE_PUBLISHED)
 */
import { execFileSync } from 'node:child_process'
import { existsSync, realpathSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import { curlytailAliases, sourceIn } from '../aliases.js'
import { tutorial, viteFor } from './vite.js'

export const FEED = 'examples/stories/apps/feed'

/** The feed's plugin: the builds module's `curlytail()`, once it's moved there, else the feed's own `install/`. */
function installPlugin(tree) {
  const moved = sourceIn(tree, 'packages/modules/builds/src/vite/index')
  return existsSync(moved) ? moved : sourceIn(tree, `${FEED}/install/installApp`)
}

/** The feed's own Vite config, at its real path: `workspace` may be a link. Undefined when the feed has none. */
function feedConfig(tree) {
  const config = join(tutorial, tree, FEED, 'vite.config.ts')
  return existsSync(config) ? realpathSync(config) : undefined
}

/** A config that builds the same from any folder (Curlytail's #151), run by the tree's own `vp` from the tree's root, where it finds its own Vite. */
function buildThroughConfig(tree, config, outDir) {
  const root = realpathSync(join(tutorial, tree))
  const args = ['build', '--config', config, '--outDir', resolve(outDir), '--emptyOutDir', '--logLevel', 'warn']
  execFileSync(join(root, 'node_modules', '.bin', 'vp'), args, { cwd: root, stdio: 'inherit' })
}

/** Builds `tree`'s feed into `outDir`, its install in `outDir/curlytail/`; `published` is where it reads its widgets. */
export async function buildFeed(tree, outDir, published = '') {
  process.env.VITE_PUBLISHED = published
  const config = feedConfig(tree)
  if (config) return buildThroughConfig(tree, config, outDir)
  // The feed's plugin is your code: loaded through Vite, as it may be TypeScript, and kept loaded while it builds.
  const loader = await viteFor(tree, {
    appType: 'custom',
    optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true, hmr: false },
  })
  try {
    const { curlytail, installApp } = await loader.ssrLoadModule(installPlugin(tree))
    const alias = curlytailAliases(tree)
    const entry = sourceIn(tree, 'examples/stories/packages/kit/src/studio')
    await build({
      configFile: false,
      // Its real folder: `workspace` may be a link, and Vite names what it builds from where the files really are.
      root: realpathSync(join(tutorial, tree, FEED)),
      logLevel: 'warn',
      plugins: [vue(), (curlytail ?? installApp)({ id: 'stories', name: 'Stories', entry, alias })],
      resolve: { alias },
      build: { outDir: resolve(outDir), emptyOutDir: true },
    })
  } finally {
    await loader.close()
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [tree, outDir, published] = process.argv.slice(2)
  if (!tree || !outDir) {
    console.error('Which tree, and where? node scripts/build.js <workspace or solutions/m13> <folder> [published]')
    process.exit(1)
  }
  await buildFeed(tree, outDir, published).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
