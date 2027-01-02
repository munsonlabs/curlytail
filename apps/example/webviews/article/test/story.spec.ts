import { describe, expect, it } from 'vite-plus/test'
import type { Story } from 'example-bridge'
import { relatedTo } from '../src/story'

const story = (id: string, kind: Story['kind'], section?: string): Story => ({ id, kind, section, headline: id })
const STORIES = [
  story('ferry', 'news', 'City'),
  story('derby', 'news', 'Sport'),
  story('rates', 'opinion', 'City'),
  story('tides', 'tides'),
  story('pier', 'news', 'City'),
]

describe('the stories related to the one the page shows', () => {
  it('are the others with a page of their own, those in its section first, never itself', () => {
    expect(relatedTo(STORIES[0]!, STORIES).map((each) => each.id)).toEqual(['rates', 'pier', 'derby'])
  })
})
