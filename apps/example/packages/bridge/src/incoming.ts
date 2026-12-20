import type { AppUpdate, Bridge } from './types'

export function applyUpdate(bridge: Bridge, update: AppUpdate): void {
  switch (update.type) {
    case 'stories': {
      const added = update.stories.length > bridge.stories.length
      bridge.stories = update.stories
      // Only the answer to `more` says whether there's another page; any other change to the stories leaves it out.
      if (update.more === undefined) break
      bridge.more = update.more
      // A page that brought nothing waits for the reader to ask again, rather than being asked for on and on.
      if (bridge.loadingMore) bridge.stalled = bridge.more && !added
      bridge.loadingMore = false
      break
    }
    case 'saved':
      bridge.saved = new Set(update.ids)
      break
    case 'read':
      bridge.read = new Set(update.ids)
      break
    case 'subscriber':
      bridge.subscriber = update.subscriber
      break
    case 'followed':
      bridge.followed = update.followed
      break
    case 'playing':
      bridge.playing = update.id
      break
    case 'editions':
      bridge.editions = update.editions
      break
    case 'download': {
      // Only for an edition the page has: one it hasn't listed can't be placed.
      if (!bridge.editions.some((edition) => edition.id === update.edition)) return
      const { progress, state, error } = update
      bridge.downloads = { ...bridge.downloads, [update.edition]: { progress, state, ...(error && { error }) } }
      break
    }
    case 'strings':
      bridge.strings = { ...bridge.strings, ...update.strings }
      break
  }
}
