import { within } from '../storage/folder.js'
import { jsonFiles } from './json.js'
import { moduleLibraryFolder, moduleStudioFolder, publishedFolder } from './places.js'

/**
 * The store as a module sees it: the libraries to read, and to write only its own folders and what a library publishes;
 * its changes take turns with the store's own (`oneAtATime`).
 */
export function moduleStore(storage, store, name) {
  return {
    oneAtATime: store.oneAtATime,
    list: store.list,
    has: store.has,
    drafts: store.drafts,
    library: (id) => jsonFiles(within(storage, moduleLibraryFolder(id, name))),
    studio: jsonFiles(within(storage, moduleStudioFolder(name))),
    published: (id) => jsonFiles(within(storage, publishedFolder(id))),
  }
}
