import type { Storage } from '../types/index'
import { within } from '../storage/folder'
import { jsonFiles } from './json'
import { moduleLibraryFolder, moduleStudioFolder, publishedFolder } from './places'
import type { Store } from './index'

// What each module's store was made over, so a service can be given its own for the request it's asked in.
const madeOver = new WeakMap<object, { storage: Storage; store: Store }>()

export function moduleStore(storage: Storage, store: Store, name: string) {
  const made = {
    oneAtATime: store.oneAtATime,
    libraries: store.libraries,
    has: store.has,
    drafts: store.drafts,
    layouts: store.layouts,
    theme: store.theme,
    icons: store.icons,
    samples: store.samples,
    revisions: store.revisions,
    saveDrafts: store.saveDrafts,
    saveTheme: store.saveTheme,
    saveLayouts: store.saveLayouts,
    saveIcons: store.saveIcons,
    newHistoryStep: store.newHistoryStep,
    settings: async () => (await store.settings())[name] as unknown,
    library: (id: string) => jsonFiles(within(storage, moduleLibraryFolder(id, name))),
    studio: jsonFiles(within(storage, moduleStudioFolder(name))),
    published: (id: string) => jsonFiles(within(storage, publishedFolder(id))),
  }
  madeOver.set(made, { storage, store })
  return made
}

export function sameRequestStore(given: ModuleStore, name: string): ModuleStore {
  const over = madeOver.get(given)
  if (!over) throw new Error(`[curlytail] The "${name}" service is given the context its caller's route was answered with.`)
  return moduleStore(over.storage, over.store, name)
}

export type ModuleStore = ReturnType<typeof moduleStore>
