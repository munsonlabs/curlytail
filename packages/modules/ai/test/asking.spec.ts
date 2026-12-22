import { describe, expect, it } from 'vite-plus/test'
import { validateDefinition } from '@curlytail/core/editing'
import type { Definition } from '@curlytail/core'
import { formatProblem } from '@curlytail/sdk/checks'
import { MAX_ATTEMPTS, askUntilItFits } from '@curlytail/ai/requests'
import { kit } from './fixtures'

const swing = (type: string): Definition => ({ version: 2, id: 'swing', name: 'Swing', root: { id: 'root', type } })

// What the studio and a build both hold a widget to: the kit's own checks, warnings aside.
const kitCheck = (answer: Definition) => {
  const problems = validateDefinition(kit, answer)
    .filter((problem) => problem.severity !== 'warning')
    .map((problem) => formatProblem(problem))
  return problems.length ? { problems } : { passed: answer }
}

describe('asking until an answer fits', () => {
  it('asks again with the problems the kit found, and keeps the answer that passes', async () => {
    const asked: unknown[] = []
    const steps: string[] = []
    const answers = [swing('Hologram'), swing('Swing')]
    const result = await askUntilItFits({
      firstStep: 'Writing the widget',
      ask: async (attempt) => (asked.push(attempt), answers[asked.length - 1]!),
      check: kitCheck,
      onStep: (step) => steps.push(step),
    })
    expect(result).toEqual({ answer: answers[1], passed: answers[1], tries: 2 })
    expect(asked[1]).toEqual({ answer: answers[0], problems: [expect.stringContaining('Hologram')] })
    expect(steps).toEqual(['Writing the widget', expect.stringMatching(/^Didn’t fit: .*Hologram/), 'Asking again (2 of 3)'])
  })

  it('says why a try didn’t fit to onRefused, when it’s given, and not as a step', async () => {
    const steps: string[] = []
    const refused: string[][] = []
    const answers = [swing('Hologram'), swing('Swing')]
    await askUntilItFits({
      firstStep: 'Writing',
      ask: async () => answers[steps.length - 1]!,
      check: kitCheck,
      onStep: (step) => steps.push(step),
      onRefused: (problems) => refused.push(problems),
    })
    expect([steps, refused]).toEqual([['Writing', 'Asking again (2 of 3)'], [[expect.stringContaining('Hologram')]]])
  })

  it('gives up after the tries allowed, with what was still wrong', async () => {
    let tries = 0
    const result = await askUntilItFits({ firstStep: 'Writing', ask: async () => (tries++, swing('Hologram')), check: kitCheck })
    expect(tries).toBe(MAX_ATTEMPTS)
    expect(result).toEqual({ problems: [expect.stringContaining('Hologram')] })
  })
})
