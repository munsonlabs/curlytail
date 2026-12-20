import { withoutTerms, withTerms } from '../following'
import type { AppUpdate, BridgeMessage, Edition, EditionDownload, FeedPage, NativeSide, PageView, Story, Terms } from '../types'
import { feedPageAt } from './remoteConfig'

export interface MockOptions {
  publication?: string
  view?: PageView
  subscriber?: boolean
  stories?: Story[]
  // Where the feed's next page is, and how it's read: the first page is `stories`.
  next?: string
  readPage?: (address: string) => Promise<FeedPage | undefined>
  editions?: Edition[]
  // Editions already on the device.
  downloaded?: string[]
  followed?: Terms
  strings?: Record<string, string>
  // How long each twentieth of a download takes, in milliseconds.
  downloadStep?: number
  // What the page does with a message besides, in place of the native side: opening a story, say.
  heard?: (message: BridgeMessage) => void
}

export interface MockNative extends NativeSide {
  tell(update: AppUpdate): void
}

const STEP = 0.05

// A pretend native side: it keeps what it's told, answers what asks, and updates the page as an app would.
export function mockNative({
  publication,
  view = 'timeline',
  subscriber = false,
  stories = [],
  next,
  readPage = feedPageAt,
  editions = [],
  downloaded = [],
  followed = {},
  strings = {},
  downloadStep = 250,
  heard = () => {},
}: MockOptions = {}): MockNative {
  const listeners = new Set<(update: AppUpdate) => void>()
  const saved = new Set<string>()
  const read = new Set<string>()
  const downloads = new Map<string, ReturnType<typeof setInterval>>()
  let following = followed
  let playing: string | undefined

  // After the call that changed it returns, as an app's update comes.
  const tell = (update: AppUpdate) => queueMicrotask(() => listeners.forEach((listener) => listener(update)))
  const progress = (edition: string, state: EditionDownload['state'], at: number) => tell({ type: 'download', edition, state, progress: at })

  function download(edition: string) {
    let at = 0
    clearInterval(downloads.get(edition))
    progress(edition, 'downloading', at)
    const timer = setInterval(() => {
      at = Math.min(1, Math.round((at + STEP) * 100) / 100)
      if (at >= 1) clearInterval(timer)
      progress(edition, at >= 1 ? 'idle' : 'downloading', at)
    }, downloadStep)
    downloads.set(edition, timer)
  }

  // A page that can't be read adds nothing and leaves `more` as it was, for the page to ask again.
  async function nextPage() {
    const page = next ? await readPage(next).catch(() => undefined) : undefined
    if (page) {
      native.stories = [...native.stories, ...page.stories]
      next = page.next
    }
    tell({ type: 'stories', stories: native.stories, more: !!next })
  }

  function answer(message: BridgeMessage): unknown {
    switch (message.type) {
      case 'save':
        if (message.saved) saved.add(message.id)
        else saved.delete(message.id)
        return tell({ type: 'saved', ids: [...saved] })
      case 'read':
        read.add(message.id)
        return tell({ type: 'read', ids: [...read] })
      case 'play':
        playing = playing === message.id ? undefined : message.id
        return tell({ type: 'playing', id: playing })
      case 'follow':
        following = message.on ? withTerms(following, message.terms) : withoutTerms(following, message.terms)
        return tell({ type: 'followed', followed: following })
      case 'calendar':
        native.stories = native.stories.map((story) => (story.id === message.id ? { ...story, inCalendar: true } : story))
        return tell({ type: 'stories', stories: native.stories })
      case 'edition-download':
        return download(message.edition)
      case 'edition-cancel':
        clearInterval(downloads.get(message.edition))
        return progress(message.edition, 'idle', 0)
      case 'edition-remove':
        progress(message.edition, 'removing', 1)
        return setTimeout(() => progress(message.edition, 'idle', 0), downloadStep * 4)
      case 'more':
        return void nextPage()
      case 'may-view':
        return true
      case 'rewrite':
        return message.url
      default:
        return undefined
    }
  }

  const native: MockNative = {
    publication,
    view,
    subscriber,
    stories,
    more: !!next,
    saved: [],
    followed,
    editions,
    strings,
    send(message) {
      heard(message)
      return answer(message)
    },
    listen(listener) {
      listeners.add(listener)
      for (const edition of downloaded) progress(edition, 'idle', 1)
    },
    tell(update) {
      if (update.type === 'stories') native.stories = update.stories
      if (update.type === 'subscriber') native.subscriber = update.subscriber
      tell(update)
    },
  }
  return native
}
