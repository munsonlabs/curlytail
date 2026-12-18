import type { Face } from '../api/fonts'

// What the server answers with, as the client reads it.
export interface Library {
  id: string
  name: string
  createdAt: string
}

export interface ListedLibrary extends Library {
  widgets: number
}

export interface TrashedLibrary extends Library {
  deletedAt: string
  keptUntil: string
}

export type DraftedKind = 'drafts' | 'theme' | 'layouts'

export type Revisions = Record<DraftedKind, number>

export interface Snapshot {
  drafts: unknown[]
  theme: Record<string, unknown>
  layouts: unknown[] | null
}

export interface HistoryEntry {
  id: string
  at: string
  updatedAt?: string
  restoredFrom?: string
}

export interface KeptImage {
  file: string
  name: string
  size: number
}

export interface Image extends KeptImage {
  url: string
}

// `url`, a stylesheet the app has of its own; `css`, where the one made from `faces` is published.
export interface Fonts {
  url?: string
  faces?: Face[]
  css?: string
}

export interface LibrarySummary extends ListedLibrary {
  drafts: unknown[]
  samples: unknown[]
  look: { vars: Record<string, unknown>; icons: Record<string, unknown> }
  // Each of its webviews that keeps drafts or a look of its own, by name: `player` is `news.player`.
  parts: string[]
  modules: Record<string, unknown>
}
