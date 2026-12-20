export type StoryKind =
  | 'news'
  | 'opinion'
  | 'live'
  | 'live-updates'
  | 'video'
  | 'webcam'
  | 'notice'
  | 'tides'
  | 'photo'
  | 'gallery'
  | 'podcast'
  | 'event'
  | 'quote'
  | 'section'
  | 'group'
  | 'catch-up'
  | 'carousel'
  | 'feed'
  | 'link'
  | 'term'
  | 'follow'
  | 'edition'
  | 'storefront'
  | 'advert'
  | 'iframe'
  | 'html'
  | 'social'
  | 'search'

export interface Photo {
  src: string
  caption?: string
  credit?: string
  link?: string
}

export interface LiveUpdate {
  time: string
  text: string
}

export interface Sponsor {
  prompt?: string
  name?: string
  link?: string
  logo?: string
}

export type Flash = string | { text: string; expires?: string }

// What following follows, by taxonomy: `{ teams: ['Waterfront Rovers'] }`.
export type Terms = Record<string, string[]>

export interface TermPicker {
  featured?: { name: string }[]
  more?: { name: string }[]
}

export interface AdvertSlot {
  unit: string
  sizes?: string
  sizesByWidth?: { sm?: string; md?: string; lg?: string }
  targeting?: Record<string, string | string[]>
  refresh?: number
  sticky?: boolean
}

export interface SocialPost {
  author: string
  handle?: string
  text: string
  url?: string
  postedAt?: string
}

export interface Story {
  id: string
  kind: StoryKind
  headline: string
  standfirst?: string
  body?: string
  section?: string
  kicker?: string
  promo?: string
  byline?: string
  image?: string
  publishedAt?: string
  locked?: boolean
  feed?: string
  // Where it lives on the web, and a link out of the app in its place.
  page?: string
  link?: string
  source?: string
  hideLink?: boolean
  classes?: string[]
  style?: string
  readSeconds?: number
  breaking?: boolean
  exclusive?: boolean
  sponsored?: boolean
  sponsor?: Sponsor
  flashes?: Record<string, Flash>
  topic?: string
  taxonomy?: Terms
  topicColour?: string
  followable?: boolean
  followTaxonomy?: string
  terms?: TermPicker
  maxTerms?: number
  related?: string[]
  ids?: string[]
  stories?: Story[]
  swipeable?: boolean
  controls?: boolean
  video?: string
  duration?: string
  embed?: string
  embedHeight?: string
  params?: Record<string, string | string[]>
  html?: string
  allowScripts?: boolean
  tides?: string
  photos?: Photo[]
  show?: string
  audio?: string
  live?: boolean
  updates?: LiveUpdate[]
  endpoint?: string
  refreshSeconds?: number
  quote?: string
  quoteBy?: string
  quoteRole?: string
  slug?: string
  startsAt?: string
  endsAt?: string
  dateLine?: string
  place?: string
  inCalendar?: boolean
  edition?: string
  advert?: AdvertSlot
  post?: SocialPost
  placeholder?: string
  sort?: string
  callback?: string
}

export interface Edition {
  id: string
  title: string
  summary?: string
  date?: string
  cost?: string
  cover?: string
  partition?: string
  skipContents?: boolean
}

export interface EditionDownload {
  progress: number
  state: 'idle' | 'downloading' | 'removing'
  error?: string
}

export interface TouchRegion {
  x: number
  y: number
  w: number
  h: number
}

export interface AdRequest {
  unit: string
  sizes: (readonly [number, number] | 'fluid')[]
  targeting: Record<string, unknown>
  refresh: number
  onRender?: (result: { empty: boolean; height?: number }) => void
}

// What fills an ad slot: the app's, which loads whatever it uses; none in the studio, a test, or with ads off.
export interface AdService {
  show(element: HTMLElement, request: AdRequest): () => void
}

// What the page asks of the native side, each as one message.
export type BridgeMessage =
  | { type: 'open'; id: string }
  | { type: 'save'; id: string; saved: boolean }
  | { type: 'read'; id: string }
  | { type: 'share'; id: string }
  | { type: 'calendar'; id: string }
  | { type: 'may-view'; id: string }
  | { type: 'play'; id: string }
  | { type: 'gallery'; photos: Photo[]; start: number }
  | { type: 'follow'; terms: Terms; on: boolean }
  | { type: 'edition-open'; edition: string; partition?: string; skipContents: boolean }
  | { type: 'edition-download'; edition: string }
  | { type: 'edition-cancel'; edition: string }
  | { type: 'edition-remove'; edition: string }
  | { type: 'track'; name: string; [detail: string]: unknown }
  | { type: 'log'; level: 'debug' | 'info'; message: string }
  | { type: 'link'; url: string }
  | { type: 'rewrite'; url: string }
  | { type: 'toast'; kind: string }
  | { type: 'touches'; regions: TouchRegion[] }
  | { type: 'more' }
  | { type: 'ready' }

// What the native side tells the page, each as one update: what changed, whole.
export type AppUpdate =
  | { type: 'stories'; stories: Story[]; more?: boolean }
  | { type: 'saved'; ids: string[] }
  | { type: 'read'; ids: string[] }
  | { type: 'subscriber'; subscriber: boolean }
  | { type: 'followed'; followed: Terms }
  | { type: 'playing'; id?: string }
  | { type: 'editions'; editions: Edition[] }
  | { type: 'download'; edition: string; progress: number; state: EditionDownload['state']; error?: string }
  | { type: 'strings'; strings: Record<string, string> }

// A page of a feed: its stories, and where the next is, from where this one was read; none on the last.
export interface FeedPage {
  stories: Story[]
  next?: string
}

// How the native side shows the page: the front page's grid, or a timeline, a story under another.
export type PageView = 'front' | 'timeline'

export type BridgeEvent = AppUpdate['type'] | 'ready'

export interface Bridge {
  publication?: string
  view: PageView
  subscriber: boolean
  stories: Story[]
  // Whether the feed has another page, and whether it's being asked for.
  more: boolean
  loadingMore: boolean
  saved: Set<string>
  read: Set<string>
  followed: Terms
  playing?: string
  editions: Edition[]
  downloads: Record<string, EditionDownload>
  strings: Record<string, string>
  adTargeting: Record<string, string>
  ads?: AdService
  isReady: boolean
  openStory(id: string): void
  toggleSave(id: string): void
  markRead(id: string): void
  share(id: string): void
  addToCalendar(id: string): void
  mayView(id: string): Promise<boolean | undefined>
  play(id: string): void
  openGallery(photos: Photo[], start?: number): void
  follow(terms: Terms, on: boolean): void
  openEdition(id: string): void
  downloadEdition(id: string): void
  cancelDownload(id: string): void
  removeEdition(id: string): void
  track(name: string, detail?: Record<string, unknown>): void
  log(level: 'debug' | 'info', message: string): void
  openLink(url: string): void
  rewriteAddress(url: string): Promise<string>
  toast(kind: string): void
  forwardTouches(regions: TouchRegion[]): void
  loadMore(): void
  ready(): void
  receive(update: AppUpdate): void
  on(event: BridgeEvent, listener: (update?: AppUpdate) => void): () => void
}

// What the app's native side puts on the page before it loads.
export interface NativeSide {
  publication?: string
  view?: PageView
  subscriber: boolean
  stories: Story[]
  more?: boolean
  saved: string[]
  read?: string[]
  followed?: Terms
  editions?: Edition[]
  strings?: Record<string, string>
  adTargeting?: Record<string, string>
  // Answers what asks for an answer (`may-view`, `rewrite`), at once or as a promise; nothing for the rest.
  send(message: BridgeMessage): unknown
  // Given what the page hears each update with, for the native side to call as things change.
  listen?(heard: (update: AppUpdate) => void): void
}

declare global {
  var exampleNative: NativeSide | undefined
  var exampleBridge: Bridge | undefined
}
