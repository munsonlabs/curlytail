import { type AskedUntilRight, type Checked, askUntilRight } from '@munsonlabs/ghostwriter/asking'

// How many times an answer gets to be put right before it's given up on, wherever it's asked for.
export const MAX_ATTEMPTS = 3

// Tries, as a log shows them: the first says what's asked, the rest that it's asking again.
const askingLabel = (tries: number, firstStep: string) => (tries ? `Asking again (${tries + 1} of ${MAX_ATTEMPTS})` : firstStep)

// What a try after the first is told: the answer that didn't fit, and why.
export interface Attempt<Answer> {
  answer: Answer
  issues: string[]
}

export interface AskingUntilItFits<Answer, Passed> {
  ask: (attempt: Attempt<Answer> | undefined) => Promise<Answer>
  check: (answer: Answer) => Checked<Passed, string[]> | Promise<Checked<Passed, string[]>>
  // What's being asked for, said as the first try starts.
  asking: string
  onStep?: (step: string) => void
  // Why a try didn't fit, where it's said apart from the steps (a thread marks the step failed): as a step otherwise.
  onRefused?: (issues: string[]) => void
}

// The one loop the studio's prompt and a build with no studio open both ask with: each try told what was wrong with the
// last, said as a step, up to MAX_ATTEMPTS.
export function askUntilItFits<Answer, Passed>({
  ask,
  check,
  asking,
  onStep = () => {},
  onRefused = (issues) => onStep(`Didn’t fit: ${issues.join('; ')}`),
}: AskingUntilItFits<Answer, Passed>): Promise<AskedUntilRight<Answer, Passed, string[]>> {
  return askUntilRight<Answer, Passed, string[], Attempt<Answer>>({
    ask: (attempt, tries) => {
      onStep(askingLabel(tries, asking))
      return ask(attempt)
    },
    check,
    retry: (answer, issues) => ({ answer, issues }),
    refused: onRefused,
    tries: MAX_ATTEMPTS,
  })
}
