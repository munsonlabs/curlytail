import type { Bridge } from '../types'
import { analyticsActions } from './analytics'
import { articleActions } from './articles'
import { editionActions } from './editions'
import { feedActions } from './feed'
import { followingActions } from './following'
import { lifecycleActions } from './lifecycle'
import { linkActions } from './links'
import { mediaActions } from './media'
import type { Send } from './send'
import { uiActions } from './ui'

export function bridgeActions(bridge: Bridge, send: Send, emit: (event: 'ready') => void) {
  return {
    ...articleActions(bridge, send),
    ...feedActions(bridge, send),
    ...mediaActions(send),
    ...followingActions(bridge, send),
    ...editionActions(bridge, send),
    ...analyticsActions(send),
    ...linkActions(send),
    ...uiActions(send),
    ...lifecycleActions(bridge, send, emit),
  }
}

export type { Send } from './send'
