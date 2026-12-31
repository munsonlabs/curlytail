import { describe, expect, it } from 'vite-plus/test'
import { CHANGE_IDEAS, WIDGET_STARTERS, askPlaceholder, changeIdeas, newWidgetStarters } from '../../src/studio/ask/starters'
import { libraryAi } from '../../src/studio/libraryAi'

const card = { id: 'scores', title: 'Live scores', prompt: 'A card for live scores' }
const count = { id: 'count', title: 'A share count', prompt: 'Add a share count to the rail', icon: 'i-lucide-share' }
const app = { ai: { guide: { bindPath: 'story.title', one: 'story' }, suggestions: [card], changes: [card] } }

// A studio with the app's words for the AI, and `news.clips`, a webview's library, with `clips` the webview's.
function hostWith(clips?: object) {
  return {
    appOf: () => app,
    workspaceFor: (library: string) => (library === 'news.clips' ? { owner: 'news' } : {}),
    service: (name: string) => (name === 'webviews' ? { aiOf: (library: string) => (library === 'news.clips' ? clips : undefined) } : undefined),
  } as unknown as Parameters<typeof libraryAi>[0]
}

describe('what a library tells the AI', () => {
  it('is its app’s for a library of its own', () => {
    expect(libraryAi(hostWith(), 'news')).toBe(app.ai)
    expect(newWidgetStarters(libraryAi(hostWith(), 'news'))).toEqual([card])
  })

  it('is a webview’s laid over its app’s: its guide’s examples winning, its ideas its own', () => {
    const clips = { guide: { bindPath: 'clip.title' }, changes: [count] }
    expect(libraryAi(hostWith(clips), 'news.clips')).toEqual({
      guide: { bindPath: 'clip.title', one: 'story' },
      suggestions: [],
      changes: [count],
    })
    expect(changeIdeas(libraryAi(hostWith(clips), 'news.clips'))).toEqual([{ icon: 'i-lucide-share', text: count.prompt }])
  })

  it('offers no widgets to make in a webview’s library that gives none, its page drawing only its parts, and the changes built in', () => {
    const ai = libraryAi(hostWith(), 'news.clips')
    expect([newWidgetStarters(ai), changeIdeas(ai)]).toEqual([[], CHANGE_IDEAS])
  })

  it('asks with an example from the ideas offered, and none where there are none, as in a webview’s library', () => {
    expect(askPlaceholder('News', newWidgetStarters(libraryAi(hostWith(), 'news')))).toBe('What should News get next? “Live scores”')
    expect(askPlaceholder('News · Clips', newWidgetStarters(libraryAi(hostWith(), 'news.clips')))).toBe(
      'What should News · Clips get next? Describe a widget to add',
    )
  })

  it('offers the ideas built in where the app gives none', () => {
    expect([newWidgetStarters({}), changeIdeas({})]).toEqual([WIDGET_STARTERS, CHANGE_IDEAS])
  })
})
