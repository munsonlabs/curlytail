import type { Definition } from '@curlytail/core'
import liveCard from './live-card.json'
import mediaFrame from './media-frame.json'
import noticeCard from './notice-card.json'
import opinionCard from './opinion-card.json'
import storyCard from './story-card.json'
import tideTimes from './tide-times.json'
import videoCard from './video-card.json'
import webcamCard from './webcam-card.json'

// In order: the first whose `match` holds draws a story. A component is never matched; it's drawn where a widget uses it.
export const widgets = [storyCard, liveCard, opinionCard, videoCard, webcamCard, noticeCard, tideTimes, mediaFrame] as Definition[]
