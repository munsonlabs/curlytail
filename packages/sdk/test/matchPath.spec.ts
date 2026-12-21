import { describe, expect, it } from 'vite-plus/test'
import { matchPath } from '@curlytail/sdk/api'

describe('a route’s path, matched against a request’s', () => {
  it('fills each :name with its part, decoded', () => {
    expect(matchPath('/api/libraries/:library/history/:id', '/api/libraries/news/history/a%20b')).toEqual({
      params: { library: 'news', id: 'a b' },
      rest: '',
    })
  })

  it('gives everything after a * at its end as the rest', () => {
    expect(matchPath('/published/:library/*', '/published/news/stories/index.json')).toEqual({
      params: { library: 'news' },
      rest: 'stories/index.json',
    })
  })

  it('fits nothing when a * at its end would take nothing', () => {
    expect(matchPath('/published/:library/*', '/published/news')).toBeUndefined()
    expect(matchPath('/published/:library/*', '/published/news/')).toBeUndefined()
  })

  it('fits nothing with a part left empty or that won’t decode', () => {
    expect(matchPath('/api/libraries/:library/layouts', '/api/libraries//layouts')).toBeUndefined()
    expect(matchPath('/api/libraries/:library', '/api/libraries/%E0%A4%A')).toBeUndefined()
  })

  it('fits nothing with a trailing slash, a part more or less, or another part', () => {
    expect(matchPath('/api/libraries/:library', '/api/libraries/news/')).toBeUndefined()
    expect(matchPath('/api/libraries/:library', '/api/libraries/news/layouts')).toBeUndefined()
    expect(matchPath('/api/libraries/:library/layouts', '/api/libraries/news')).toBeUndefined()
    expect(matchPath('/api/libraries/:library/layouts', '/api/libraries/news/drafts')).toBeUndefined()
  })

  it('takes a * anywhere but its end as itself', () => {
    expect(matchPath('/api/*/drafts', '/api/*/drafts')).toEqual({ params: {}, rest: '' })
    expect(matchPath('/api/*/drafts', '/api/news/drafts')).toBeUndefined()
  })
})
