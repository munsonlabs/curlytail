import { withoutTerms, withTerms } from './following'
import type { Bridge, BridgeMessage, Photo, Terms } from './types'

export type Send = (message: BridgeMessage) => unknown

// What the page asks of the native side, each a message sent through it.
export function bridgeActions(bridge: Bridge, send: Send) {
  return {
    openStory: (id: string) => void send({ type: 'open', id }),
    // Shown saved at once; the native side's next `saved` update settles it.
    toggleSave(id: string) {
      if (!bridge.saved.delete(id)) bridge.saved.add(id)
      send({ type: 'save', id, saved: bridge.saved.has(id) })
    },
    markRead(id: string) {
      bridge.read.add(id)
      send({ type: 'read', id })
    },
    share: (id: string) => void send({ type: 'share', id }),
    addToCalendar: (id: string) => void send({ type: 'calendar', id }),
    // For a locked story with no screen of its own: the native side shows its paywall and says whether the reader may go on.
    async mayView(id: string): Promise<boolean | undefined> {
      const answer = await send({ type: 'may-view', id })
      return typeof answer === 'boolean' ? answer : undefined
    },

    // One page at a time, and none past the last: the native side's next `stories` update brings it.
    loadMore() {
      if (!bridge.more || bridge.loadingMore) return
      bridge.loadingMore = true
      bridge.stalled = false
      send({ type: 'more' })
    },

    // The native player plays it, or pauses it when it's what's playing, and says so with a `playing` update.
    play: (id: string) => void send({ type: 'play', id }),
    openGallery: (photos: Photo[], start = 0) => void send({ type: 'gallery', photos, start }),

    follow(terms: Terms, on: boolean) {
      bridge.followed = on ? withTerms(bridge.followed, terms) : withoutTerms(bridge.followed, terms)
      send({ type: 'follow', terms, on })
    },

    openEdition(id: string) {
      const edition = bridge.editions.find((each) => each.id === id)
      if (edition) send({ type: 'edition-open', edition: id, partition: edition.partition, skipContents: edition.skipContents === true })
    },
    // Its progress comes back as `download` updates, in `downloads`.
    downloadEdition: (id: string) => void send({ type: 'edition-download', edition: id }),
    cancelDownload: (id: string) => void send({ type: 'edition-cancel', edition: id }),
    removeEdition: (id: string) => void send({ type: 'edition-remove', edition: id }),

    track: (name: string, detail: Record<string, unknown> = {}) => void send({ type: 'track', name, ...detail }),
    openLink: (url: string) => void send({ type: 'link', url }),
    // An embed's address as the native side would load it (signed for a subscriber, say); as it was when it gives none.
    async rewriteAddress(url: string): Promise<string> {
      const answer = await send({ type: 'rewrite', url })
      return typeof answer === 'string' && answer !== '' ? answer : url
    },
    toast: (kind: string) => void send({ type: 'toast', kind }),
  }
}
