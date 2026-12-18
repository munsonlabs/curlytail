import { afterEach, describe, expect, it } from 'vite-plus/test'
import { openStory } from '../src/open'

afterEach(() => delete globalThis.curlytailApp)

const opening = (story: string, search = '') => {
  const opened: string[] = []
  openStory(story, { search, open: (page) => opened.push(page) })
  return opened
}

describe('a story tapped in a browser', () => {
  it('opens on the story page installed beside the front page, for the publication', () => {
    history.replaceState(null, '', '/front.html')
    globalThis.curlytailApp = { version: 'v1', webviews: { 'story-page': 'v1/webviews/story-page/' } }
    expect(opening('night-ferry', '?publication=herald-north')).toEqual([
      `${location.origin}/front/curlytail/v1/webviews/story-page/?library=herald-north&story=night-ferry`,
    ])
  })

  it('opens the library and channel a preview asks for, as the studio’s phone does', () => {
    globalThis.curlytailApp = { version: 'v1', webviews: { 'story-page': 'v1/webviews/story-page/' } }
    expect(opening('night-ferry', '?preview&library=trial&channel=preview')).toEqual([
      `${location.origin}/front/curlytail/v1/webviews/story-page/?library=trial&story=night-ferry&channel=preview`,
    ])
  })

  it('opens nothing when the install has no story page', () => {
    globalThis.curlytailApp = { version: 'v1' }
    expect(opening('night-ferry')).toEqual([])
  })
})
