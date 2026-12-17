import { describe, expect, it } from 'vite-plus/test'
import { anotherTake, promptShown } from '../../src/studio/prompt/runLog'

describe('another take on a run', () => {
  it('asks once to be different, however many times it’s tried, and the thread shows only what was asked', () => {
    const tried = anotherTake('A louder title')
    const triedAgain = anotherTake(tried)
    expect(triedAgain).toBe(tried)
    expect(triedAgain.split('(Another take').length).toBe(2)
    expect(promptShown(triedAgain)).toBe('A louder title')
  })
})
