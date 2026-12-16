import type { Storage } from '../types/index'
import { changeQueue } from './changeQueue'
import { draftingStore } from './drafting'
import { jsonFiles } from './json'
import { libraryStore } from './libraries'
import { previewStore } from './preview'
import { trashStore } from './trash'

export function createStore(storage: Storage) {
  const files = jsonFiles(storage)
  const libraries = libraryStore(files)
  const preview = previewStore(files)
  const drafting = draftingStore(files, library)
  const trash = trashStore(files)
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
    revisions: drafting.revisions,
    history: drafting.history,
    historyEntry: drafting.historyEntry,
    create: oneAtATime(library.create),
    remove: oneAtATime(trash.trash),
    trashed: oneAtATime(trash.trashed),
    restore: oneAtATime(trash.restore),
    saveKind: oneAtATime(drafting.saveKind),
    saveDrafts: oneAtATime((id: string, widgets: unknown[], revision?: number) => drafting.saveKind(id, 'drafts', widgets, revision)),
    saveTheme: oneAtATime((id: string, vars: Record<string, unknown>, revision?: number) => drafting.saveKind(id, 'theme', vars, revision)),
    saveLayouts: oneAtATime((id: string, layouts: unknown[], revision?: number) => drafting.saveKind(id, 'layouts', layouts, revision)),
    restoreHistory: oneAtATime(drafting.restoreHistory),
    saveIcons: oneAtATime(library.saveIcons),
    saveSamples: oneAtATime(library.saveSamples),
    savePreview: oneAtATime(preview.savePreview),
  }
}

export type Store = ReturnType<typeof createStore>
