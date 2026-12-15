import { describe, expect, it } from 'vite-plus/test'
import { publishedBase } from '../src/publishedBase'

describe('where the feed reads its widgets', () => {
  it('is the studio’s address it was built with', () => {
    expect(publishedBase({ BASE_URL: '/', VITE_PUBLISHED: 'https://studio.example.com/published/stories/' })).toBe(
      'https://studio.example.com/published/stories/',
    )
  })

  it('ends in a slash however it was given', () => {
    expect(publishedBase({ BASE_URL: '/', VITE_PUBLISHED: 'https://studio.example.com/published/stories' })).toBe(
      'https://studio.example.com/published/stories/',
    )
  })

  it('is its own published/ when it was built with none, as in development', () => {
    expect(publishedBase({ BASE_URL: '/', VITE_PUBLISHED: '' })).toBe('/published/')
    expect(publishedBase({ BASE_URL: '/feed/' })).toBe('/feed/published/')
  })
})
