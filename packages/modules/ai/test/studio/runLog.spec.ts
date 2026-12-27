import { describe, expect, it } from 'vite-plus/test'
import { refinementsFor } from '../../src/studio/prompt/refinements'
import { type RunEntry, anotherTake, promptShown, threadFor } from '../../src/studio/prompt/runLog'

describe('another take on a run', () => {
  it('asks once to be different, however many times it’s tried, and the thread shows only what was asked', () => {
    const tried = anotherTake('A louder title')
    const triedAgain = anotherTake(tried)
    expect(triedAgain).toBe(tried)
    expect(triedAgain.split('(Another take').length).toBe(2)
    expect(promptShown(triedAgain)).toBe('A louder title')
  })
})

const run = (id: number, fields: Partial<RunEntry>): RunEntry => ({
  id,
  at: 0,
  prompt: 'Bolder',
  status: 'done',
  steps: [],
  mode: 'change',
  ...fields,
})

describe('the editor’s thread', () => {
  it('is the open widget’s changes, and what wasn’t about any one widget', () => {
    const entries = [run(1, { widget: 'card' }), run(2, { mode: 'widgets' }), run(3, { widget: 'quote' })]
    expect(threadFor(entries, 'card').map((entry) => entry.id)).toEqual([1, 2])
    expect(threadFor(entries, 'quote').map((entry) => entry.id)).toEqual([2, 3])
  })

  it('offers follow-ups on the latest change still standing, and none on new widgets or what was discarded', () => {
    const kept = run(1, { decision: 'kept' })
    expect(refinementsFor(kept, [kept]).map((each) => each.label)).toEqual(['Simpler', 'More space', 'Match the theme', 'Bolder'])
    expect(refinementsFor(kept, [kept, run(2, {})])).toEqual([])
    const discarded = run(3, { decision: 'discarded' })
    const widgets = run(4, { mode: 'widgets' })
    expect([refinementsFor(discarded, [discarded]), refinementsFor(widgets, [widgets])]).toEqual([[], []])
  })
})
