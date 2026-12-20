import { actionsSource } from './actions'
import { advertSource } from './advert'
import { appSource } from './app'
import { editionSource } from './edition'
import { embedSource } from './embed'
import { eventSource } from './event'
import { gallerySource } from './gallery'
import { groupSource } from './group'
import { labelsSource } from './labels'
import { liveSource } from './live'
import { podcastSource } from './podcast'
import { quoteSource } from './quote'
import { readingSource } from './reading'
import { relatedSource } from './related'
import { remoteSource } from './remote'
import { searchSource } from './search'
import { storySource } from './story'
import { stringsSource } from './strings'
import { timeSource } from './time'
import { timelineSource } from './timeline'
import { topicSource } from './topic'
import { videoSource } from './video'

// In the order a studio lists them.
export const kitSources = [
  storySource,
  appSource,
  stringsSource,
  timeSource,
  readingSource,
  labelsSource,
  topicSource,
  relatedSource,
  groupSource,
  actionsSource,
  eventSource,
  editionSource,
  videoSource,
  gallerySource,
  podcastSource,
  liveSource,
  quoteSource,
  advertSource,
  embedSource,
  searchSource,
  remoteSource,
  timelineSource,
]

export { actionsSource, appSource, storySource }
