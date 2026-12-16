import type { Storage } from '../types/index'
import { within } from '../storage/folder'
import { jsonFiles } from './json'
import { moduleLibraryFolder, moduleStudioFolder, publishedFolder } from './places'
import type { Store } from './index'

export function moduleStore(storage: Storage, store: Store, name: string) {
  return {
    libraries: store.libraries,
    has: store.has,
    drafts: store.drafts,
    layouts: store.layouts,
    theme: store.theme,
    icons: store.icons,
    samples: store.samples,
    settings: async () => (await store.settings())[name] as unknown,
    library: (id: string) => jsonFiles(within(storage, moduleLibraryFolder(id, name))),
    studio: jsonFiles(within(storage, moduleStudioFolder(name))),
    published: (id: string) => jsonFiles(within(storage, publishedFolder(id))),
  }
}

export type ModuleStore = ReturnType<typeof moduleStore>
