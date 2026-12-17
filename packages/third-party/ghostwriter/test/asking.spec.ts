import { describe, expect, it } from 'vite-plus/test'
import { type Checked, askUntilRight } from '../src/asking'

describe('askUntilRight', () => {
  it('asks again, told what was wrong, until an answer passes', async () => {
    const asked: unknown[] = []
    const heard: string[][] = []
    const answers = ['nine', '9']
    const result = await askUntilRight({
      ask: async (again, attempt) => (asked.push(again), answers[attempt]!),
      check: (answer): Checked<number, string[]> => (/^\d+$/.test(answer) ? { passed: Number(answer) } : { issues: [`"${answer}" isn't a number`] }),
      retry: (answer, issues) => ({ answer, issues }),
      refused: (issues) => heard.push(issues),
    })
    expect(result).toEqual({ answer: '9', passed: 9 })
    expect(asked).toEqual([undefined, { answer: 'nine', issues: ['"nine" isn\'t a number'] }])
    expect(heard).toEqual([['"nine" isn\'t a number']])
  })

  it('gives up after its tries with why the last one didn’t pass', async () => {
    let tried = 0
    const result = await askUntilRight({
      ask: async () => ++tried,
      check: (answer) => ({ issues: `try ${answer} won't do` }),
      retry: () => undefined,
      tries: 2,
    })
    expect([result, tried]).toEqual([{ issues: "try 2 won't do" }, 2])
  })

  it('throws for no tries at all: that’s a mistake in the asking, not the answer', async () => {
    await expect(askUntilRight({ ask: async () => 1, check: () => ({ passed: 1 }), retry: () => undefined, tries: 0 })).rejects.toThrow(
      '[ghostwriter] askUntilRight asks at least once',
    )
  })
})
