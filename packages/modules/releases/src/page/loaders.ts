import { createLibraryLoader } from '@curlytail/core'
import type { IndexCache, Kit, LibraryLoader, LibraryLoaderOptions } from '@curlytail/core'
import { type Channel, apiPaths, channelFile } from '@curlytail/sdk/api'

export interface ChannelWhere {
  library: string
  channel?: Channel
  // One of the library's webviews, published with it: its channel's index is the library's, named for it.
  webview?: string
  // The studio's address; this page's own when it's left out.
  base?: string
  cache?: IndexCache
  fetch?: LibraryLoaderOptions['fetch']
}

// A library on a channel, as an app draws it: its index from the studio at `base`, then each widget as it's drawn.
export function createChannelLoader(kit: Kit, { library, channel = 'live', webview, base = '', cache, fetch }: ChannelWhere): LibraryLoader {
  const index = `${base.replace(/\/+$/, '')}${apiPaths.published(`${library}/${channelFile(channel, webview)}`)}`
  return createLibraryLoader(kit, index, { ...(cache && { cache }), ...(fetch && { fetch }) })
}
