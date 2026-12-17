import type { Definition } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/editing'

// What a webview's card draws: the first of its widgets a sample takes, on that sample.
export function coverOf(widgets: readonly Definition[], samples: readonly unknown[] = []) {
  for (const data of samples) {
    const definition = matchDefinition(data, widgets)
    if (definition) return { definition, data }
  }
  return undefined
}

export interface Released {
  releases: { number: number; webviews?: string[] }[]
  channels: { live?: { release: number } }
}

// Whether a webview's library has started (its drafts saved), and whether what's live of its library has it.
export function statusOf(started: boolean, webview: string, released?: Released): { label: string; live: boolean } {
  if (!started) return { label: 'Not started', live: false }
  const live = released?.channels.live?.release
  const has = live !== undefined && released!.releases.find((release) => release.number === live)?.webviews?.includes(webview)
  return has ? { label: `Live in release ${live}`, live: true } : { label: 'Not live', live: false }
}
