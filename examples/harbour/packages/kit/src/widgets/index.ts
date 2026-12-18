import type { Definition } from '@curlytail/core'
import liveCard from './live-card.json'
import opinionCard from './opinion-card.json'
import storyCard from './story-card.json'

// In order: the first whose `match` holds draws a story.
export const widgets = [storyCard, liveCard, opinionCard] as Definition[]
