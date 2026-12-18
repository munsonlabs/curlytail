import type { Guard } from '@curlytail/core'
import type { HeraldBridge, HeraldStory } from 'harbour-bridge'

// Asked before every tap, so no widget, however it's edited, opens a locked story for someone who doesn't subscribe.
export const paywall: Guard = ({ action, data, context }) =>
  action !== 'actions.open' || (data as HeraldStory | undefined)?.locked !== true || (context as HeraldBridge | undefined)?.subscriber === true
