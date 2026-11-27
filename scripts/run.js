#!/usr/bin/env node
/**
 * Runs a module in Node as Vite would bundle it, so it can import a kit's .vue blocks: through a Vite server with the
 * Vue plugin, Curlytail's package names pointing into the tree the file is in (a milestone's solution, or `workspace`).
 *
 *   node scripts/run.js workspace/examples/stories/apps/feed/publish.js
 *   node scripts/run.js solutions/m10/examples/stories/apps/feed/publish.js
 */
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { treeOf, viteFor } from './vite.js'

/** Loads `file` through Vite, which runs it, then closes the server. */
export async function runModule(file) {
  const tree = treeOf(file)
  if (!tree) throw new Error(`${file} isn't in workspace/ or a solution: run.js reads Curlytail from the tree a file is in.`)
  const server = await viteFor(tree, {
    appType: 'custom',
    // Nothing for a browser: no pages to look through for what to bundle ahead.
    optimizeDeps: { noDiscovery: true, entries: [] },
    server: { middlewareMode: true, hmr: false },
  })
  try {
    await server.ssrLoadModule(resolve(file))
  } finally {
    await server.close()
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = process.argv[2]
  if (!file) {
    console.error('Which file? node scripts/run.js <file>')
    process.exit(1)
  }
  await runModule(file).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
