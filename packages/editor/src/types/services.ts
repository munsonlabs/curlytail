import type { Definition, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import type { TokenFont } from '@curlytail/pegboard'
import type { DropPosition } from '@curlytail/pegboard/drag'
import type { Channel, PageChannel } from '@curlytail/sdk/api'
import type { HostApp, LibraryImagesOf } from './host'
import type { Editor } from './index'

export type { DropPosition }

// A module never imports another: it asks for a service by its name, which `StudioServices` ties to its contract.

/** A studio's service found by its name, nothing where none gives it. */
export type ServiceOf = <Name extends keyof StudioServices>(name: Name) => StudioServices[Name] | undefined

/** Every service of a studio, by name, and what it offers: a module's, for the host's `service(name)`, or a plugin's, for the editor's. */
export interface StudioServices {
  ai: AiContract
  app: AppContract
  blockDrop: BlockDropContract
  extensions: ExtensionsContract
  fieldHints: FieldHints
  fonts: FontsContract
  images: LibraryImagesOf
  /** `layouts`: there only while the layouts module is, so the AI may lay widgets out. */
  layouts: true
  releases: ReleasesContract
  webviewPage: WebviewPageContract
  webviews: WebviewsContract
}

/** `app`: each library's app, read where it's installed, and the addresses and pages it's at. */
export interface AppContract {
  load(): Promise<void>
  // `null` while its app is read, `undefined` for none of its own (the one built in is used then).
  appOf(library: string): HostApp | null | undefined
  problemOf(library: string): string | undefined
  // Where a new library's app is offered, the app installed at an address and why there's none, and naming it a library's.
  offeredAddress(): string
  appAt(address: string, options?: { retry?: boolean }): Promise<HostApp | undefined>
  problemAt(address: string): string | undefined
  setAddress(library: string, address: string): Promise<unknown>
  // A library's apps by name, the one it's edited with among them, and the pages each one's install opens.
  appsOf(library: string): { apps: { name: string }[]; edit?: string }
  pagesOf(library: string, app: string): { preview?: string; webviewPages: Record<string, string> } | null | undefined
}

/** `extensions`: the folders of a library's kept extensions, as a release names them. */
export interface ExtensionsContract {
  keptPaths(library: string): Promise<string[]>
}

/** A library's releases, as far as another module reads them: which webviews each has, and the one that's live. */
export interface ReleasesRead {
  releases: { number: number; webviews?: string[] }[]
  channels: { live?: { release: number } }
}

/** `releases`: which channels a library has a release on, its releases, and its layouts as readers have them. */
export interface ReleasesContract {
  channelsOf(library: string): Partial<Record<Channel, boolean>>
  releases(library: string): Promise<ReleasesRead>
  liveLayouts(library: string): Promise<LayoutDefinition[]>
  discardable(layout: LayoutDefinition, live: readonly LayoutDefinition[]): { live?: LayoutDefinition }
}

/** What a release takes of one of a library's webviews. */
export interface WebviewToPublish {
  kit: Kit
  widgets: Definition[]
  layouts?: readonly LayoutDefinition[]
  vars?: TokenValues
}

/** Each of a library's webviews as a release takes it, by id, or why one can't go. */
export type WebviewParts = { parts: Record<string, WebviewToPublish>; problem?: undefined } | { parts?: undefined; problem: string }

/** A webview's words for the AI, laid over its app's: its guide's examples, and its ideas, widgets to make and changes. */
export interface WebviewAi {
  guide?: Record<string, string>
  suggestions?: unknown[]
  changes?: unknown[]
}

/** `webviews`: what a library's webviews send with its release, and what a webview's library tells the AI. */
export interface WebviewsContract {
  releaseParts(library: string): Promise<WebviewParts>
  aiOf(library: string): WebviewAi | undefined
}

/** `ai`, the editor's: opens the prompt, starting with `draft`. */
export interface AiContract {
  ask(draft?: string): void
}

/** `fonts`, the editor's: the families a theme's font tokens offer. */
export interface FontsContract {
  families(): TokenFont[]
}

/** A block dragged onto a widget: from Insert, a kit's or the library's with the props it starts with, or `from` a node of
 * one of the library's widgets, which moves. */
export type DraggedBlock = { block: string; props?: Record<string, unknown> } | { from: { widget: string; node: string } }

/** `blockDrop`: a block dropped into one of the library's widgets the editor may not have open, as onto a webview's page. */
export interface BlockDropContract {
  /** Where `dragged` would go by `node` of `widget`, `at` how far down the node it is, 0 to 1; none where it can't go. */
  positionAt(editor: Editor, widget: string, dragged: DraggedBlock, node: string, at: number): DropPosition | undefined
  /** Drops it there: the widget opened, the block added (or moved, from another widget too) as one undoable change and selected. */
  drop(editor: Editor, widget: string, dragged: DraggedBlock, node: string, position: DropPosition): Promise<void>
}

/** `fieldHints`: by block type and prop, the names of a sample's fields a dropped block binds to first. */
export type FieldHints = Record<string, Record<string, string[]>>

/** What a webview's page draws its drafts with besides them: its library's look, icons, layouts and extensions. */
export interface PageLook {
  look: TokenValues
  icons: Record<string, unknown>
  layouts: unknown[]
  extensions: string[]
}

/** `webviewPage`: the webview open in the editor, its page on each channel, and what that page draws with. */
export interface WebviewPageContract {
  library: string
  title: string
  at(channel: PageChannel): string | undefined
  channels(): Partial<Record<PageChannel, boolean>>
  pageLook(): Promise<PageLook | undefined>
}
