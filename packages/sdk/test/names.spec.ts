// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { sameSite, siteDomain, siteIn, siteName, typedSite, webAddressProblem } from '@curlytail/sdk/addresses'

describe('siteIn', () => {
  it('finds a full address, without what the sentence puts after it', () => {
    expect(siteIn('Look at https://example.com/news, and make cards like theirs')).toBe('https://example.com/news')
    expect(siteIn('cards like these (http://example.org/sport).')).toBe('http://example.org/sport')
  })

  it('finds a bare host with a well-known ending', () => {
    expect(siteIn('go to www.example.co.uk and build widgets based on their site')).toBe('https://www.example.co.uk')
    expect(siteIn('Widgets like the cards on example.com/news.')).toBe('https://example.com/news')
  })

  it('finds none in a request that only names fields, files or numbers', () => {
    expect(siteIn('bind the title to story.title and show item.entry.author')).toBeUndefined()
    expect(siteIn('a card like card.json, version 2.0, for someone@example.com')).toBeUndefined()
    expect(siteIn('A quote card and a video card')).toBeUndefined()
  })

  it('names a site by its host', () => {
    expect(siteName('https://www.example.com/news')).toBe('example.com')
  })
})

describe('sameSite', () => {
  it("knows a site's app feed and its website as the same site's", () => {
    expect(siteDomain('https://app.example.com/editionfeed/3/feed.json')).toBe('example.com')
    expect(sameSite('https://app.example.com/feed.json', 'https://example.com')).toBe(true)
    expect(sameSite('https://feeds.example.co.uk/a.json', 'https://www.example.co.uk')).toBe(true)
  })

  it('tells two sites apart, and takes no address for one', () => {
    expect(sameSite('https://app.example.com/feed.json', 'https://news.example.org')).toBe(false)
    expect(sameSite('https://one.co.uk', 'https://two.co.uk')).toBe(false)
    expect(sameSite(undefined, 'https://example.com')).toBe(false)
  })
})

describe('typedSite', () => {
  it('is the host of an address as typed', () => {
    expect(typedSite('https://www.example.com/news')).toBe('example.com')
    expect(typedSite('a card for scores')).toBeUndefined()
  })
})

describe('webAddressProblem', () => {
  it('is nothing for an http or https address, or nothing typed', () => {
    expect([webAddressProblem(' https://app.example.com/curlytail '), webAddressProblem('http://localhost:5320'), webAddressProblem('')]).toEqual([
      undefined,
      undefined,
      undefined,
    ])
  })

  it('says what’s wrong with anything else, in a sentence', () => {
    expect(webAddressProblem('example.com')).toBe('Not an address: it starts https://')
    expect(webAddressProblem('https://example .com')).toBe('Not an address: it starts https://')
    expect(webAddressProblem('ftp://example.com')).toBe('An http or https address.')
  })
})
