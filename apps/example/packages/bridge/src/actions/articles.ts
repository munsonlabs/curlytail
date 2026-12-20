import type { Bridge } from '../types'
import type { Send } from './send'

export function articleActions(bridge: Bridge, send: Send) {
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
    // For a locked story with no page of its own: the native side shows its paywall and says whether the reader may go on.
    async mayView(id: string): Promise<boolean | undefined> {
      const answer = await send({ type: 'may-view', id })
      return typeof answer === 'boolean' ? answer : undefined
    },
  }
}
