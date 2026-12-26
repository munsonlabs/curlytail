import { describe, expect, it } from 'vite-plus/test'
import { PATHS, apiPaths, channelFile, fillPath, ownerOf, partOf } from '@curlytail/sdk/api'

describe('the server’s paths', () => {
  it('fills in each part a path names, encoded, so an id with a space or a slash can’t break it', () => {
    expect(fillPath(PATHS.drafts, { library: 'news' })).toBe('/api/libraries/news/drafts')
    expect(fillPath(PATHS.drafts, { library: 'daily news/../x' })).toBe('/api/libraries/daily%20news%2F..%2Fx/drafts')
    expect(apiPaths.restoreHistory('news', '1765000000000')).toBe('/api/libraries/news/history/1765000000000/restore')
  })

  it('say which part a path was given none of, rather than filling in undefined', () => {
    expect(() => fillPath(PATHS.image, { library: 'news' })).toThrow(
      '[curlytail] fillPath("/api/libraries/:library/images/:file") was given no file.',
    )
  })

  it('leave a published file’s name as a path of its own', () => {
    expect(apiPaths.published('stories/widgets/card.k3x9a.json')).toBe('/published/stories/widgets/card.k3x9a.json')
    expect(apiPaths.publish('stories/index.json')).toBe('/api/published/stories/index.json')
  })

  it('name a webview’s channel files after it', () => {
    expect(channelFile('live')).toBe('index.json')
    expect(channelFile('preview', 'player')).toBe('index.player.preview.json')
  })
})

describe('a library’s parts', () => {
  it('are its webviews, <library>.<webview>, never one named preview', () => {
    expect(partOf('news.player')).toEqual({ owner: 'news', part: 'player' })
    expect(partOf('news')).toBeUndefined()
    expect(partOf('news.preview')).toBeUndefined()
    expect(ownerOf('news.player')).toBe('news')
    expect(ownerOf('news')).toBe('news')
  })
})
