import type { Access, Storage } from '../types/index'
import { within } from '../storage/folder'
import { jsonFiles } from './json'
import { moduleLibraryFolder, moduleStudioFolder, publishedFolder } from './places'
import type { Store } from './index'

interface Made {
  storage: Storage
  store: Store
  access?: Access
}

// The request each module's store was made for, so a service can be given its own for it, and answer as its person may see.
const madeFor = new WeakMap<object, Made>()

// No list of every library: a module lists them through the `sharing` service, only those the person may see.
export function moduleStore(storage: Storage, store: Store, name: string, access?: Access) {
  const made = {
    // A save, newHistoryStep or a service's change takes a turn itself: called inside oneAtATime, it waits forever.
    oneAtATime: store.oneAtATime,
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
    images: store.images,
    addImage: store.addImage,
    newHistoryStep: store.newHistoryStep,
    settings: async () => (await store.settings())[name] as unknown,
    library: (id: string) => jsonFiles(within(storage, moduleLibraryFolder(id, name))),
    studio: jsonFiles(within(storage, moduleStudioFolder(name))),
    published: (id: string) => jsonFiles(within(storage, publishedFolder(id))),
  }
  madeFor.set(made, { storage, store, access })
  return made
}

export function requestOf(given: object, service: string): Made {
  const made = madeFor.get(given)
  if (!made) throw new Error(`[curlytail] The "${service}" service is given the context its caller's route was answered with.`)
  return made
}

export function sameRequestStore(given: object, name: string): ModuleStore {
  const { storage, store, access } = requestOf(given, name)
  return moduleStore(storage, store, name, access)
}

export type ModuleStore = ReturnType<typeof moduleStore>
