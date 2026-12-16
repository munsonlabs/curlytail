#!/usr/bin/env node
/**
 * Builds the stories feed as it's deployed, with its kit installed beside it: the feed's own `install/installApp`, the
 * Vite plugin you write in chapter 13, added to its build (in the real repo, the feed's `vite.config.ts` adds it).
 *
 *   node scripts/build.js workspace <folder>                   your feed, built into <folder>
 *   node scripts/build.js solutions/m13 <folder> <published>   reading its widgets from <published> (VITE_PUBLISHED)
 */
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

/** Builds `tree`'s feed into `outDir`, its install in `outDir/curlytail/`; `published` is where it reads its widgets. */
export async function buildFeed(tree, outDir, published = '') {
  process.env.VITE_PUBLISHED = published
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
