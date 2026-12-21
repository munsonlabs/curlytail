import type { Storage } from '../types/index'
import type { LibrarySharing } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import { sharingStore } from './sharing'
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
  const libraries = libraryStore(files)
  const preview = previewStore(files)
  const drafting = draftingStore(files, libraries)
  const trash = trashStore(files)
  const images = imageStore(files)
  const fonts = fontStore(files)
  const settings = settingsStore(files)
  const sharing = sharingStore(files)
  const oneAtATime = changeQueue(storage)

  return {
    oneAtATime,
    libraries: libraries.libraries,
    listed: libraries.listed,
    settings: settings.settings,
    has: libraries.has,
    sharing: sharing.sharing,
    trashedSharing: sharing.trashedSharing,
    parts: libraries.parts,
    drafts: libraries.drafts,
    layouts: libraries.layouts,
    theme: libraries.theme,
    themeTemplate: libraries.themeTemplate,
    icons: libraries.icons,
    samples: libraries.samples,
    previewFile: preview.previewFile,
    images: images.images,
    imageFile: images.imageFile,
    fonts: fonts.fonts,
    fontFile: fonts.fontFile,
    fontsStylesheet: fonts.fontsStylesheet,
    revisions: drafting.revisions,
    history: drafting.history,
    snapshot: drafting.snapshot,
    // Shared with `sharedWith` in the same change, so no one else sees it unshared in between. An id in the trash is
    // refused: deleting the new library would replace the trashed one, which its maker may not be shared on.
    create: oneAtATime(async (given: { id?: unknown; name?: unknown }, sharedWith?: LibrarySharing) => {
      if (await trash.holds(given.id)) throw new ServerError(`${JSON.stringify(given.id)} is in the trash: bring it back, or pick another id.`, 409)
      const made = await libraries.create(given)
      if (sharedWith) await sharing.writeSharing(made.id, sharedWith)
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
    newHistoryStep: oneAtATime(drafting.newHistoryStep),
    saveIcons: oneAtATime(libraries.writeIcons),
    saveThemeTemplate: oneAtATime(libraries.writeThemeTemplate),
    saveSamples: oneAtATime(libraries.writeSamples),
    savePreview: oneAtATime(preview.savePreview),
    saveSettings: oneAtATime(settings.saveSettings),
    saveSharing: oneAtATime(sharing.writeSharing),
    addImage: oneAtATime(images.addImage),
    removeImage: oneAtATime(images.removeImage),
    saveFonts: oneAtATime(fonts.saveFonts),
    addFont: oneAtATime(fonts.addFont),
    removeFont: oneAtATime(fonts.removeFont),
  }
}

export type Store = ReturnType<typeof createStore>
