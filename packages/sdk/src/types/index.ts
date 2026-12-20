import type { Face } from '../api/fonts'
import type { Role } from '../api/roles'

// What the server answers with, as the client reads it.
export interface Library {
  id: string
  name: string
  createdAt: string
}

// `role`, what the person asking can do in it.
export interface ListedLibrary extends Library {
  widgets: number
  role?: Role
}

export interface TrashedLibrary extends Library {
  deletedAt: string
  keptUntil: string
  role?: Role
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

// Who's signed in and what they can do across the studio: `roles` false where the server sets none, everyone a
// publisher of every library.
export interface SignedInAs {
  person?: string
  role: Role
  admin: boolean
  roles: boolean
}

// `who`: an email, `@` and a domain, or a group or a script's client id.
export interface Share {
  who: string
  role: Role
}

// Who a library is shared with: `everyone`, everyone signed in at their role across the studio, and each share.
export interface LibrarySharing {
  everyone?: boolean
  shares: Share[]
}
