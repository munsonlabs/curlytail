import type { Definition, Kit, LayoutDefinition, TokenValues } from '@curlytail/core'
import type { Channel } from '@curlytail/sdk/api'

// What a module asks of another's service, said once: the module that provides it `satisfies` it, and the one asking
// imports it, as a module never imports another.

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
  clientFor(library: string): { releases(library: string): Promise<ReleasesRead> }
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

/** `webviews`: what a library's webviews send with its release. */
export interface WebviewsContract {
  releaseParts(library: string): Promise<WebviewParts>
}

/** `ai`, the editor's: opens the prompt, starting with `draft`. */
export interface AiContract {
  ask(draft?: string): void
}
