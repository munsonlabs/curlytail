import { describe, expect, it } from 'vite-plus/test'
import { pageAt } from '@curlytail/sdk/api'

describe('an app’s page at a library and channel', () => {
  it('adds them to what the address already asks of the page, keeping it', () => {
    expect(pageAt('https://app.example.com', 'news')).toBe('https://app.example.com/?library=news')
    expect(pageAt('https://app.example.com/page.html?preview=true&live_domain=app.example.com', 'news', 'preview')).toBe(
      'https://app.example.com/page.html?preview=true&live_domain=app.example.com&library=news&channel=preview',
    )
    expect(pageAt('https://app.example.com/?library=other&channel=preview', 'news')).toBe('https://app.example.com/?library=news')
    expect(pageAt(undefined, 'news')).toBeUndefined()
  })

  it('names the library wherever the address says {library}, and needs one to', () => {
    const page = 'https://app.example.com/?live_domain=https://studio.example.com/data/{library}'
    expect(pageAt(page, 'news')).toBe('https://app.example.com/?live_domain=https%3A%2F%2Fstudio.example.com%2Fdata%2Fnews&library=news')
    expect(pageAt(page)).toBeUndefined()
    expect(pageAt('https://app.example.com/')).toBe('https://app.example.com/')
  })

  it('names the feed picked wherever the address says {feed}, else all of them', () => {
    const page = 'https://app.example.com/?stories=https://studio.example.com/data/{library}/feed-{feed}.json'
    const stories = (url: string | undefined) => new URL(url!).searchParams.get('stories')
    expect(stories(pageAt(page, 'news', 'live', 'sport'))).toBe('https://studio.example.com/data/news/feed-sport.json')
    expect(stories(pageAt(page, 'news'))).toBe('https://studio.example.com/data/news/feed-all.json')
  })
})
