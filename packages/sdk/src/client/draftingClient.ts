import { FORMATS, upgradeDefinition } from '@curlytail/core/editing'
import { apiPaths } from '../api/api'
import type { Fonts, HistoryEntry, Image, Revisions, Snapshot } from '../types/index'
import type { Requests } from './requests'
import type { Revisions as RevisionsKept } from './revisions'

// Saved before a format step, a widget is brought up as it's read, so the studio edits, checks and saves it current.
const currentDrafts = (widgets: unknown) =>
  Array.isArray(widgets) ? widgets.map((widget) => upgradeDefinition(widget, { to: FORMATS.definition.write }).value) : widgets

const currentSnapshot = <Kept extends Partial<Snapshot>>(snapshot: Kept): Kept => ({ ...snapshot, drafts: currentDrafts(snapshot.drafts) })

export interface Upload {
  name: string
  data: string
}

export interface FontUpload extends Upload {
  family?: string
  weight?: string
  style?: string
}

// What a library keeps while it's edited; layouts come as they were saved, as layouts have no format steps yet.
export const draftingClient = ({ api }: Pick<Requests, 'api'>, { read, save, sawAll }: RevisionsKept) => ({
  drafts: async (library: string) =>
    currentDrafts((await read<{ widgets: unknown[] }>(library, 'drafts', apiPaths.drafts(library))).widgets) as unknown[],
  saveDrafts: (library: string, widgets: unknown[]) => save<{ revision: number }>(library, 'drafts', apiPaths.drafts(library), { widgets }),
  layouts: async (library: string) => (await read<{ layouts: unknown[] | null }>(library, 'layouts', apiPaths.layouts(library))).layouts,
  saveLayouts: (library: string, layouts: unknown[]) => save<{ revision: number }>(library, 'layouts', apiPaths.layouts(library), { layouts }),
  theme: async (library: string) => (await read<{ vars: Record<string, unknown> }>(library, 'theme', apiPaths.theme(library))).vars,
  saveTheme: (library: string, vars: Record<string, unknown>) => save<{ revision: number }>(library, 'theme', apiPaths.theme(library), { vars }),
  themeTemplate: async (library: string) =>
    (await api<{ template: { base: Record<string, string> } | null }>('GET', apiPaths.themeTemplate(library))).template,
  saveThemeTemplate: (library: string, template: { base: Record<string, string> } | null) =>
    api<{ template: unknown }>('PUT', apiPaths.themeTemplate(library), { template }),

  history: async (library: string) => (await api<{ history: HistoryEntry[] }>('GET', apiPaths.history(library))).history,
  historyEntry: async (library: string, entry: string) =>
    currentSnapshot((await api<{ snapshot: Snapshot }>('GET', apiPaths.historyEntry(library, entry))).snapshot),
  async restoreHistory(library: string, entry: string) {
    const answer = await api<Snapshot & { revisions: Revisions }>('POST', apiPaths.restoreHistory(library, entry))
    sawAll(library, answer)
    return currentSnapshot(answer)
  },

  icons: async (library: string) => (await api<{ icons: Record<string, unknown> }>('GET', apiPaths.icons(library))).icons,
  saveIcons: async (library: string, icons: Record<string, unknown>) =>
    (await api<{ icons: Record<string, unknown> }>('PUT', apiPaths.icons(library), { icons })).icons,
  samples: async (library: string) => (await api<{ samples: { feeds?: unknown[]; list?: unknown[] } }>('GET', apiPaths.samples(library))).samples,
  saveSamples: async (library: string, samples: { feeds?: unknown[]; list?: unknown[] }) =>
    (await api<{ samples: { feeds?: unknown[]; list?: unknown[] } }>('PUT', apiPaths.samples(library), { samples })).samples,
  savePreview: (library: string, files: Record<string, unknown>) => api<{ saved: boolean }>('PUT', apiPaths.preview(library), { files }),

  fonts: async (library: string) => (await api<{ fonts: Fonts }>('GET', apiPaths.fonts(library))).fonts,
  saveFonts: async (library: string, fonts: Fonts) => (await api<{ fonts: Fonts }>('PUT', apiPaths.fonts(library), { fonts })).fonts,
  addFont: async (library: string, font: FontUpload) => (await api<{ fonts: Fonts }>('POST', apiPaths.fontFiles(library), font)).fonts,
  removeFont: async (library: string, file: string) => (await api<{ fonts: Fonts }>('DELETE', apiPaths.fontFile(library, file))).fonts,
  images: async (library: string) => (await api<{ images: Image[] }>('GET', apiPaths.images(library))).images,
  addImage: async (library: string, image: Upload) => (await api<{ images: Image[] }>('POST', apiPaths.images(library), image)).images,
  removeImage: async (library: string, file: string) => (await api<{ images: Image[] }>('DELETE', apiPaths.image(library, file))).images,
})
