import { describe, expect, it } from 'vite-plus/test'
import { checkedGuide } from '@curlytail/ai/requests'

describe('the app’s examples for the rules', () => {
  it('are kept as given, each a piece of text, and none is nothing', () => {
    expect(checkedGuide({ bindPath: 'story.title' })).toEqual({ bindPath: 'story.title' })
    expect(checkedGuide(undefined)).toBeUndefined()
  })

  it('throw for one that isn’t text: that’s the app’s code to put right', () => {
    expect(() => checkedGuide({ bindPath: 3 })).toThrow('[curlytail] ai.guide’s bindPath is text')
  })
})
