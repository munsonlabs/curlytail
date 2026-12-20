import { withoutTerms, withTerms } from '../following'
import type { Bridge, Terms } from '../types'
import type { Send } from './send'

export function followingActions(bridge: Bridge, send: Send) {
  return {
    follow(terms: Terms, on: boolean) {
      bridge.followed = on ? withTerms(bridge.followed, terms) : withoutTerms(bridge.followed, terms)
      send({ type: 'follow', terms, on })
    },
  }
}
