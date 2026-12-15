import type { Guard } from '@curlytail/core'
import type { StoriesContext, Story } from './types'

// The kit's guard: every tap is asked here first, so no widget, however it's edited, opens a premium story for free.
export const paywall: Guard = ({ action, data, context }) =>
  action !== 'actions.open' || (data as Story | undefined)?.premium !== true || (context as StoriesContext | undefined)?.subscriber === true
