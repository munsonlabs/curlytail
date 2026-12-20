import { afterEach, describe, expect, it } from 'vite-plus/test'
import { openStory } from '../src/open'

afterEach(() => delete globalThis.curlytailApp)

const opening = (story: string, { search = '', publication }: { search?: string; publication?: string } = {}) => {
  const opened: string[] = []
  openStory(story, { publication, search, open: (page) => opened.push(page) })
  return opened
}

describe('a story tapped in a browser', () => {
  it('opens on the story page installed beside the feed, for the library the bridge names', () => {
    history.replaceState(null, '', '/')
    globalThis.curlytailApp = { version: 'v1', webviews: { 'story-page': 'v1/webviews/story-page/' } }
    expect([...opening('waterfront'), ...opening('waterfront', { publication: 'north' })]).toEqual([
      `${location.origin}/curlytail/v1/webviews/story-page/?library=example&story=waterfront`,
      `${location.origin}/curlytail/v1/webviews/story-page/?library=north&story=waterfront`,
    ])
  })

  it('opens the library and channel a preview asks for, as the studio’s phone does', () => {
    globalThis.curlytailApp = { version: 'v1', webviews: { 'story-page': 'v1/webviews/story-page/' } }
    expect(opening('waterfront', { search: '?preview&library=trial&channel=preview' })).toEqual([
      `${location.origin}/curlytail/v1/webviews/story-page/?library=trial&story=waterfront&channel=preview`,
    ])
  })

  it('opens nothing when the install has no story page', () => {
    globalThis.curlytailApp = { version: 'v1' }
    expect(opening('waterfront')).toEqual([])
  })
})
