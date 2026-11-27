import { relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { tanukitAliases } from '../aliases.js'

/** The tutorial's own folder. */
export const tutorial = fileURLToPath(new URL('..', import.meta.url))

/**
 * The tree a file is in, as `tanukitAliases` takes it: a milestone's solution (`solutions/m10`), or `workspace`,
 * yours. Undefined for a file in neither.
 */
export function treeOf(file) {
  const path = relative(tutorial, resolve(file)).split('\\').join('/')
  return /^(solutions\/m\d+|workspace)\//.exec(path)?.[1]
}

/**
 * A Vite server for one tree, with the Vue plugin and Curlytail's package names pointing into that tree: a page's dev
 * server (`server`, its options), or, with `middlewareMode`, one only for loading modules through.
 */
export function viteFor(tree, options = {}) {
  return createServer({
    configFile: false,
    logLevel: 'warn',
    plugins: [vue()],
    resolve: { alias: tanukitAliases(tree) },
    ...options,
    server: { fs: { allow: [tutorial] }, ...options.server },
  })
}
