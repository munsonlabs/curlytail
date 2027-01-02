import { afterEach, describe, expect, it } from 'vite-plus/test'
import { openStory } from '../src/open'

afterEach(() => delete globalThis.curlytailApp)

const STUDIO = 'https://studio.example.com'

const opening = async (story: string, { search = '', publication }: { search?: string; publication?: string } = {}) => {
  const opened: string[] = []
  await openStory(story, { publication, search, open: (page) => opened.push(page) })
  return opened
}

describe('a story tapped in a browser', () => {
  it('opens on the article page installed beside the app’s page, for the library the bridge names', async () => {
    history.replaceState(null, '', '/')
    globalThis.curlytailApp = { studio: STUDIO, version: 'v1', webviews: { article: 'v1/webviews/article/' } }
    expect([...(await opening('waterfront')), ...(await opening('waterfront', { publication: 'north' }))]).toEqual([
      `${location.origin}/curlytail/v1/webviews/article/?library=example&story=waterfront`,
      `${location.origin}/curlytail/v1/webviews/article/?library=north&story=waterfront`,
    ])
  })

  it('opens the library and channel a preview asks for, as the studio’s phone does', async () => {
    globalThis.curlytailApp = { studio: STUDIO, version: 'v1', webviews: { article: 'v1/webviews/article/' } }
    expect(await opening('waterfront', { search: '?preview&library=trial&channel=preview' })).toEqual([
      `${location.origin}/curlytail/v1/webviews/article/?library=trial&story=waterfront&channel=preview`,
    ])
  })

  it('opens nothing when the install has no article page', async () => {
    globalThis.curlytailApp = { studio: STUDIO, version: 'v1' }
    expect(await opening('waterfront')).toEqual([])
  })
})
