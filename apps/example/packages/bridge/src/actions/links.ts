import type { Send } from './send'

export function linkActions(send: Send) {
  return {
    openLink: (url: string) => void send({ type: 'link', url }),
    // An embed's address as the native side would load it (signed for a subscriber, say); as it was when it gives none.
    async rewriteAddress(url: string): Promise<string> {
      const answer = await send({ type: 'rewrite', url })
      return typeof answer === 'string' && answer !== '' ? answer : url
    },
  }
}
