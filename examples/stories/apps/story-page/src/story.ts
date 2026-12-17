import { createContext, samples } from 'stories-kit'
import type { StoriesContext, Story } from 'stories-kit'
import { storyPageSamples } from 'stories-kit/story-page'

export function storyFrom(search = globalThis.location?.search ?? ''): Story {
  const asked = new URLSearchParams(search).get('story')
  return storyPageSamples.find((story) => story.id === asked) ?? storyPageSamples[0]!
}

// The others in its section first, then the rest: never itself.
export function relatedTo(story: Story): Story[] {
  const others = storyPageSamples.filter((each) => each.id !== story.id)
  return [...others.filter((each) => each.section === story.section), ...others.filter((each) => each.section !== story.section)]
}

const pageWith = (story: string) => {
  const page = new URL(globalThis.location.href)
  page.searchParams.set('story', story)
  return page.href
}

// A related story opens here, in place; sharing and closing are the app's, when the page is in one.
export const pageContext = (app: Pick<StoriesContext, 'share' | 'close'> = {}): StoriesContext =>
  createContext({
    share: app.share ?? ((id) => void globalThis.navigator?.share?.({ url: pageWith(id) }).catch(() => undefined)),
    close: app.close ?? (() => history.back()),
    viewArticle: (id) => {
      if (samples.some((each) => each.id === id)) globalThis.location.assign(pageWith(id))
    },
  })
