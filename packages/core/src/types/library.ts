import type { ComputedRef, ShallowRef } from 'vue'
import type { Definition, Problem, Test } from './widget'
import type { FetchFile, IconSet, Kit, PickOptions, TokenValues } from './kit'
import type { ExtensionFailure } from './extensions'
import type { LayoutDefinition } from './layouts'

export interface LibraryOptions {
  publishedAt?: Date | string
  vars?: TokenValues
  icons?: IconSet
  extensions?: readonly string[]
}

export interface SkippedWidget {
  id: string
  name?: string
  problems: Problem[]
}

export interface IndexEntry {
  id: string
  name?: string
  match?: Test[]
  kind?: 'component'
  file: string
  definition?: Definition
}

export interface LibraryIndex {
  format: 'blocks-index'
  version: number
  kit?: string
  publishedAt?: string
  vars?: TokenValues
  icons?: IconSet
  extensions?: string[]
  checked?: string
  layouts?: string
  bundle?: { file: string; bytes: number }
  widgets: IndexEntry[]
}

export interface Publication {
  index: LibraryIndex
  files: Record<string, string>
}

export type IndexCache = Pick<Storage, 'getItem' | 'setItem'>

export interface LibraryLoaderOptions {
  fetch?: FetchFile
  // Each refresh drawn at once, even where it's on screen, as an editor's preview wants.
  drawsChangesAtOnce?: boolean
  loadExtension?: (folder: string) => Promise<unknown>
  cache?: IndexCache
}

export interface LibraryLoader {
  index: Readonly<ShallowRef<LibraryIndex | undefined>>
  error: Readonly<ShallowRef<Error | undefined>>
  skipped: ComputedRef<readonly SkippedWidget[]>
  failed: Readonly<ShallowRef<readonly ExtensionFailure[]>>
  definitions: ComputedRef<Definition[]>
  layouts: Readonly<ShallowRef<readonly LayoutDefinition[]>>
  vars: ComputedRef<TokenValues>
  kit: ComputedRef<Kit>
  ready: Promise<LibraryIndex>
  pick(data: unknown, options?: PickOptions): string | undefined
  load(id: string): Promise<Definition | undefined>
  loadFor(data: unknown, options?: PickOptions): Promise<Definition | undefined>
  warm(items?: readonly unknown[]): Promise<void>
  heightFor(id: string, width: number): number | undefined
  loadLayouts(): Promise<readonly LayoutDefinition[]>
  refresh(): Promise<boolean>
}

export interface ElementOptions {
  kit: Kit
  context?: unknown
  indexFor: (where: { library: string; channel: string }) => string
  stylesheet: string
  fontsFor?: (library: string) => string
  tag?: string
}
