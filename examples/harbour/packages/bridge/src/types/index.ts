export interface HeraldStory {
  id: string
  kind: 'news' | 'opinion' | 'live' | 'video' | 'webcam' | 'notice' | 'tides'
  headline: string
  standfirst?: string
  body?: string
  section?: string
  byline?: string
  image?: string
  publishedAt?: string
  locked?: boolean
  video?: string
  embed?: string
  html?: string
  tides?: string
}

export interface HeraldBridge {
  publication: string
  subscriber: boolean
  stories: HeraldStory[]
  saved: Set<string>
  openStory(id: string): void
  toggleSave(id: string): void
  track(name: string, detail?: Record<string, unknown>): void
}

export interface HeraldMessage {
  type: 'open' | 'save' | 'track'
  [field: string]: unknown
}

// What the app's native side puts on the page before it loads.
export interface HeraldNative {
  publication: string
  subscriber: boolean
  stories: HeraldStory[]
  saved: string[]
  send(message: HeraldMessage): void
}

declare global {
  var heraldNative: HeraldNative | undefined
}
