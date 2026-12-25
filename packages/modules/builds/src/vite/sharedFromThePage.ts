import { resolve } from 'node:path'
import { defaultClientConditions, defaultServerConditions } from 'vite'
import type { Alias, AliasOptions, Plugin } from 'vite'
import { lookupsOnThePage } from './lookupsOnThePage'
import { type Shared, readShared } from './readShared'

// Not Vite's own, nor one to an address: the parts are built and read in Node, where neither means anything.
export const resolvesInNode = (alias: Alias) => !String(alias.find).includes('@vite/') && !/^[a-z]+:\/\//i.test(alias.replacement)

const aliasList = (alias: AliasOptions | undefined): Alias[] =>
  Array.isArray(alias) ? [...alias] : Object.entries(alias ?? {}).map(([find, replacement]) => ({ find, replacement: String(replacement) }))

const aliasFor = (shared: Shared) => (alias: Alias) =>
  shared.ids.some((id) => (alias.find instanceof RegExp ? alias.find.test(id) : alias.find === id))

// For any other build a Curlytail page loads, a kit extension's say: Vue and Curlytail are the page's, each import a lookup.
export function sharedFromThePage(): Plugin {
  let shared: Shared = { key: '', ids: [] }
  return {
    name: 'curlytail:shared-from-the-page',
    enforce: 'pre',
    async config(config) {
      const alias = aliasList(config.resolve?.alias)
      shared = await readShared(resolve(config.root ?? '.'), {
        alias: alias.filter(resolvesInNode),
        conditions: config.resolve?.conditions ?? [...defaultClientConditions],
        serverConditions: config.ssr?.resolve?.conditions ?? [...defaultServerConditions],
      })
      // An alias that ran a shared module from source would take it before this could leave it out.
      const sharedAlias = aliasFor(shared)
      config.resolve = { ...config.resolve, alias: alias.filter((each) => !sharedAlias(each)) }
    },
    resolveId: (id) => (shared.ids.includes(id) ? { id, external: true } : undefined),
    renderChunk: (code) => lookupsOnThePage(code, shared),
  }
}
