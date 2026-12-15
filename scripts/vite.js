import { realpathSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { curlytailAliases } from '../aliases.js'

/** The tutorial's own folder. */
export const tutorial = fileURLToPath(new URL('..', import.meta.url))

/**
 * The tree a file is in, as `curlytailAliases` takes it: a milestone's solution (`solutions/m10`), or `workspace`,
 * yours. Undefined for a file in neither.
 */
export function treeOf(file) {
  const path = relative(tutorial, resolve(file)).split('\\').join('/')
  return /^(solutions\/m\d+|workspace)\//.exec(path)?.[1]
}

/**
 * A Vite server for one tree, with the Vue plugin (and any other `plugins`) and Curlytail's package names pointing into
 * that tree: a page's dev server (`server`, its options), or, with `middlewareMode`, one only for loading modules through. `workspace` may be a
 * link to your own repo beside this one, so Vite may serve the folder it really is too.
 */
export function viteFor(tree, options = {}) {
  return createServer({
    configFile: false,
    logLevel: 'warn',
    resolve: { alias: curlytailAliases(tree) },
    ...options,
    plugins: [vue(), ...(options.plugins ?? [])],
    server: { fs: { allow: [tutorial, realpathSync(join(tutorial, tree))] }, ...options.server },
  })
}
