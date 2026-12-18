import { changeQueue } from './changeQueue.js'
import { draftingStore } from './drafting.js'
import { imageStore } from './images.js'
import { jsonFiles } from './json.js'
import { libraryStore } from './libraries.js'
import { trashStore } from './trash.js'

/** Everything the server keeps, over any Storage, as JSON files laid out in one place: read as they are, changed one at a time. */
export function createStore(storage) {
  const files = jsonFiles(storage)
  const library = libraryStore(files)
  const drafting = draftingStore(files, library)
  const trash = trashStore(files)
  const images = imageStore(files)
  const oneAtATime = changeQueue()

  return {
    oneAtATime,
    list: library.list,
    has: library.has,
    drafts: library.drafts,
    layouts: library.layouts,
    theme: library.theme,
    revisions: drafting.revisions,
    history: drafting.history,
    historyEntry: drafting.historyEntry,
    images: images.images,
    imageFile: images.imageFile,
    create: oneAtATime(library.create),
    remove: oneAtATime(trash.trash),
    trashed: oneAtATime(trash.trashed),
    restore: oneAtATime(trash.restore),
    saveKind: oneAtATime(drafting.saveKind),
    restoreHistory: oneAtATime(drafting.restoreHistory),
    addImage: oneAtATime(images.addImage),
  }
}
