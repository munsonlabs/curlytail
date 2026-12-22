import { describe, expect, it } from 'vite-plus/test'
import { validateDefinition } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import { formatIssue } from '@curlytail/sdk/checks'
import { MAX_ATTEMPTS, askUntilItFits, checkedGuide } from '@curlytail/ai/requests'
import { kit } from './fixtures'

const swing = (type: string): Definition => ({ version: 2, id: 'swing', name: 'Swing', root: { id: 'root', type } })

// What the studio and a build both hold a widget to: the kit's own checks, warnings aside.
const kitCheck = (answer: Definition) => {
  const issues = validateDefinition(kit, answer)
    .filter((issue) => issue.severity !== 'warning')
    .map((issue) => formatIssue(issue))
  return issues.length ? { issues } : { passed: answer }
}

describe('asking until an answer fits', () => {
  it('asks again with the problems the kit found, and keeps the answer that passes', async () => {
    const asked: unknown[] = []
    const steps: string[] = []
    const answers = [swing('Hologram'), swing('Swing')]
    const result = await askUntilItFits({
      asking: 'Writing the widget',
      ask: async (attempt) => (asked.push(attempt), answers[asked.length - 1]!),
      check: kitCheck,
      onStep: (step) => steps.push(step),
    })
    expect(result).toEqual({ answer: answers[1], passed: answers[1] })
    expect(asked[1]).toEqual({ answer: answers[0], issues: [expect.stringContaining('Hologram')] })
    expect(steps).toEqual(['Writing the widget', expect.stringMatching(/^Didn’t fit: .*Hologram/), 'Asking again (2 of 3)'])
  })

  it('says why a try didn’t fit to onRefused, when it’s given, and not as a step', async () => {
    const steps: string[] = []
    const refused: string[][] = []
    const answers = [swing('Hologram'), swing('Swing')]
    await askUntilItFits({
      asking: 'Writing',
      ask: async () => answers[steps.length - 1]!,
      check: kitCheck,
      onStep: (step) => steps.push(step),
      onRefused: (issues) => refused.push(issues),
    })
    expect([steps, refused]).toEqual([['Writing', 'Asking again (2 of 3)'], [[expect.stringContaining('Hologram')]]])
  })

  it('gives up after the tries allowed, with what was still wrong', async () => {
    let tries = 0
    const result = await askUntilItFits({ asking: 'Writing', ask: async () => (tries++, swing('Hologram')), check: kitCheck })
    expect(tries).toBe(MAX_ATTEMPTS)
    expect(result).toEqual({ issues: [expect.stringContaining('Hologram')] })
  })
})

describe('the app’s examples for the rules', () => {
  it('are kept as given, each a piece of text, and none is nothing', () => {
    expect(checkedGuide({ bindPath: 'story.title' })).toEqual({ bindPath: 'story.title' })
    expect(checkedGuide(undefined)).toBeUndefined()
  })

  it('throw for one that isn’t text: that’s the app’s code to put right', () => {
    expect(() => checkedGuide({ bindPath: 3 })).toThrow('[curlytail] ai.guide’s bindPath is text')
  })
})
