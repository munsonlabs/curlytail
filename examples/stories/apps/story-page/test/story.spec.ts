import { describe, expect, it } from 'vite-plus/test'
import { relatedTo, storyFrom } from '../src/story'

describe('the story the page shows', () => {
  it('is the one its address names, else the first article', () => {
    expect(storyFrom('?story=harbour').id).toBe('harbour')
    expect(storyFrom('').id).toBe('rail-strike')
    expect(storyFrom('?story=nothing-by-that-id').id).toBe('rail-strike')
    expect(storyFrom('?story=mayor').type).toBe('article')
  })

  it('relates the others, those in its section first, never itself', () => {
    expect(relatedTo(storyFrom('?story=harbour')).map((story) => story.id)).toEqual(['allotments', 'rail-strike', 'cup-final', 'rates', 'festival'])
  })
})
