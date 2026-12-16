import type { Storage } from '../types/index'
import { changeQueue } from './changeQueue'
import { jsonFiles } from './json'
import { libraryStore } from './libraries'
import { previewStore } from './preview'

export function createStore(storage: Storage) {
  const files = jsonFiles(storage)
  const library = libraryStore(files)
  const preview = previewStore(files)
  const oneAtATime = changeQueue()

  return {
    libraries: library.libraries,
    has: library.has,
    parts: library.parts,
    drafts: library.drafts,
    layouts: library.layouts,
    theme: library.theme,
    icons: library.icons,
    samples: library.samples,
    previewFile: preview.previewFile,
    create: oneAtATime(library.create),
    remove: oneAtATime(library.remove),
    saveDrafts: oneAtATime(library.saveDrafts),
    saveLayouts: oneAtATime(library.saveLayouts),
    saveTheme: oneAtATime(library.saveTheme),
    saveIcons: oneAtATime(library.saveIcons),
    saveSamples: oneAtATime(library.saveSamples),
    savePreview: oneAtATime(preview.savePreview),
  }
}

export type Store = ReturnType<typeof createStore>
