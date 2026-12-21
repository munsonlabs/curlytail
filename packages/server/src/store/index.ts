import type { Storage } from '../types/index'
import type { LibraryAccess } from '@curlytail/sdk/api'
import { accessStore } from './access'
import { changeQueue } from './changeQueue'
import { draftingStore } from './drafting'
import { fontStore } from './fonts'
import { imageStore } from './images'
import { jsonFiles } from './json'
import { libraryStore } from './libraries'
import { previewStore } from './preview'
import { settingsStore } from './settings'
import { trashStore } from './trash'

export function createStore(storage: Storage) {
  const files = jsonFiles(storage)
  const library = libraryStore(files)
  const preview = previewStore(files)
  const drafting = draftingStore(files, library)
  const trash = trashStore(files)
  const images = imageStore(files)
  const fonts = fontStore(files)
  const studio = settingsStore(files)
  const shared = accessStore(files)
  const oneAtATime = changeQueue(storage)

  return {
    oneAtATime,
    libraries: library.libraries,
    list: library.list,
    settings: studio.settings,
    has: library.has,
    access: shared.access,
    trashedAccess: shared.trashedAccess,
    parts: library.parts,
    drafts: library.drafts,
    layouts: library.layouts,
    theme: library.theme,
    themeTemplate: library.themeTemplate,
    icons: library.icons,
    samples: library.samples,
    previewFile: preview.previewFile,
    images: images.images,
    imageFile: images.imageFile,
    fonts: fonts.fonts,
    fontFile: fonts.fontFile,
    fontsStylesheet: fonts.fontsStylesheet,
    revisions: drafting.revisions,
    history: drafting.history,
    historyEntry: drafting.historyEntry,
    // Shared with `access` in the same change, so no one else sees it unshared in between.
    create: oneAtATime(async (given: { id?: unknown; name?: unknown }, access?: LibraryAccess) => {
      const made = await library.create(given)
      if (access) await shared.writeAccess(made.id, access)
      return made
    }),
    remove: oneAtATime(trash.trash),
    trashed: oneAtATime(trash.trashed),
    restore: oneAtATime(trash.restore),
    saveKind: oneAtATime(drafting.saveKind),
    saveDrafts: oneAtATime((id: string, widgets: unknown[], revision?: number) => drafting.saveKind(id, 'drafts', widgets, revision)),
    saveTheme: oneAtATime((id: string, vars: Record<string, unknown>, revision?: number) => drafting.saveKind(id, 'theme', vars, revision)),
    saveLayouts: oneAtATime((id: string, layouts: unknown[], revision?: number) => drafting.saveKind(id, 'layouts', layouts, revision)),
    restoreHistory: oneAtATime(drafting.restoreHistory),
    saveIcons: oneAtATime(library.writeIcons),
    saveThemeTemplate: oneAtATime(library.writeThemeTemplate),
    saveSamples: oneAtATime(library.writeSamples),
    savePreview: oneAtATime(preview.savePreview),
    saveSettings: oneAtATime(studio.saveSettings),
    saveAccess: oneAtATime(shared.writeAccess),
    addImage: oneAtATime(images.addImage),
    removeImage: oneAtATime(images.removeImage),
    saveFonts: oneAtATime(fonts.saveFonts),
    addFont: oneAtATime(fonts.addFont),
    removeFont: oneAtATime(fonts.removeFont),
  }
}

export type Store = ReturnType<typeof createStore>
