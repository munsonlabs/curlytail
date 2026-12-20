import type { Photo } from '../types'
import type { Send } from './send'

export function mediaActions(send: Send) {
  return {
    // The native player plays it, or pauses it when it's what's playing, and says so with a `playing` update.
    play: (id: string) => void send({ type: 'play', id }),
    openGallery: (photos: Photo[], start = 0) => void send({ type: 'gallery', photos, start }),
  }
}
