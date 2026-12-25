import { runnerImport } from 'vite'
import type { Resolving } from './resolving'

export interface Shared {
  key: string
  ids: readonly string[]
}

interface SharedEntry {
  SHARED_KEY: string
  SHARED_MODULES: readonly string[]
}

// Read through a Vite of its own, closed once read: a Vite config is loaded before any alias applies, so an import of
// `@curlytail/core/shared` here would need core built first.
export async function readShared(root: string, { alias, serverConditions }: Resolving): Promise<Shared> {
  const inline = { resolve: { conditions: serverConditions } }
  const { module } = await runnerImport<SharedEntry>('@curlytail/core/shared', {
    root,
    resolve: { alias },
    environments: { inline },
    logLevel: 'silent',
  })
  return { key: module.SHARED_KEY, ids: module.SHARED_MODULES }
}
