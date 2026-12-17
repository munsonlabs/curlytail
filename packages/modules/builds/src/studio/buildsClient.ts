import type { Client } from '@curlytail/sdk/client'
import { buildsPaths } from '../paths'
import type { EveryLibraryApps, LibraryApps, ReadLibraryApps } from '../types/index'

export function buildsClient({ requests: { api } }: Client) {
  return {
    everyLibrary: () => api<EveryLibraryApps>('GET', buildsPaths.libraries()),
    libraryApps: (library: string) => api<ReadLibraryApps>('GET', buildsPaths.library(library)),
    setLibraryApps: (library: string, apps: LibraryApps) => api<ReadLibraryApps>('PUT', buildsPaths.library(library), apps),
  }
}
