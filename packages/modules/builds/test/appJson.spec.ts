import { describe, expect, it } from 'vite-plus/test'
import { APP_JSON_FORMAT, previewPage, readAppJson } from '@curlytail/builds'

const AT = 'https://site.example.com/curlytail'

describe('an install’s app.json, written by hand', () => {
  it('is read in its own format as it is, an app with no name named by its id', () => {
    const json = {
      format: 1,
      id: 'news',
      version: 'abc',
      label: '5.20.0',
      base: 'abc/',
      studio: 'https://studio.example.com',
      files: ['studio/index.js'],
      webviews: { page: '../webviews/page/' },
      webviewPreviews: { page: '?feed={studio}/published/samples/{library}/page.json' },
      preview: '/news.html?library={library}',
    }
    expect(readAppJson(json, AT)).toEqual({ appJson: { ...json, name: 'news' } })
  })

  it('keeps a webview’s preview only where it’s a query its page is asked with', () => {
    const json = { id: 'news', version: 'abc', files: [], webviews: { page: 'p/' }, webviewPreviews: { page: 'https://elsewhere.example.com/' } }
    expect(readAppJson(json, AT)).not.toHaveProperty('appJson.webviewPreviews')
  })

  it('reads one with only what a build must say, and no webviews', () => {
    expect(readAppJson({ format: 1, id: 'news', name: 'News', version: 'abc', files: [] }, AT)).toEqual({
      appJson: { format: 1, id: 'news', name: 'News', version: 'abc', files: [], webviews: {} },
    })
  })

  it('reads format 0, which said no format and listed its webviews as ids, each page in its version’s folder', () => {
    const read = readAppJson({ id: 'news', version: 'abc', base: 'abc/', files: [], webviews: ['page'] }, AT)
    expect(read).toMatchObject({ appJson: { format: 0, webviews: { page: 'abc/webviews/page/' } } })
  })

  it('refuses one newer than it reads: deploy the studio again', () => {
    expect(readAppJson({ format: APP_JSON_FORMAT + 1, id: 'news', version: 'abc', files: [] }, AT).problem).toBe(
      `${AT}/app.json is format ${APP_JSON_FORMAT + 1}, newer than this studio reads (${APP_JSON_FORMAT}): deploy the studio again.`,
    )
  })

  it('says why one isn’t a build’s, or names an app the server can’t keep', () => {
    expect(readAppJson('<!doctype html>', AT).problem).toBe(`${AT}/app.json isn't an app build's manifest ({ id, version, files }).`)
    expect(readAppJson({ id: 'news', version: 'v1', files: [7] }, AT).problem).toBe(
      `${AT}/app.json isn't an app build's manifest ({ id, version, files }).`,
    )
    expect(readAppJson({ id: 'News!', version: 'abc', files: [] }, AT).problem).toBe(
      `${AT}/app.json names its app "News!": an id is lowercase letters, digits and dashes.`,
    )
  })
})

describe('an app’s preview page', () => {
  const at = { address: 'https://news.example.com/widgets/curlytail', library: 'daily news', studio: 'https://studio.example.com/', feed: 'sport' }

  it('fills {library}, {feed}, {origin} and {studio}, from the site’s root or whole', () => {
    expect(previewPage('/news.html?library={library}&feed={feed}&from={origin}/samples&studio={studio}', at)).toBe(
      'https://news.example.com/news.html?library=daily%20news&feed=sport&from=https://news.example.com/samples&studio=https://studio.example.com',
    )
    expect(previewPage('{origin}/', at)).toBe('https://news.example.com/')
    expect(previewPage('https://elsewhere.example.com/?library={library}', at)).toBe('https://elsewhere.example.com/?library=daily%20news')
    expect(previewPage('{studio}/preview/{library}', at)).toBe('https://studio.example.com/preview/daily%20news')
  })

  it('shows every feed when none is picked, and is nothing when the app names no page', () => {
    expect(previewPage('/?feed={feed}', { ...at, feed: undefined })).toBe('https://news.example.com/?feed=all')
    expect(previewPage(undefined, at)).toBeUndefined()
  })
})
