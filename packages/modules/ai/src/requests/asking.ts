import type { Checked } from '../types/index'

// How many times an answer gets to be put right before it's given up on, wherever it's asked for.
export const MAX_ATTEMPTS = 3

// Tries, as a log shows them: the first says what's asked, the rest that it's asking again.
const askingLabel = (attempt: number, first: string) => (attempt ? `Asking again (${attempt + 1} of ${MAX_ATTEMPTS})` : first)

// What a try after the first is told: the answer that didn't fit, and why.
export interface Attempt<Answer> {
  answer: Answer
  issues: string[]
}

export interface AskingUntilItFits<Answer, Passed> {
  ask: (attempt: Attempt<Answer> | undefined) => Promise<Answer>
  check: (answer: Answer) => Checked<Passed> | Promise<Checked<Passed>>
  // What's being asked for, said as the first try starts.
  asking: string
  onStep?: (step: string) => void
  // Why a try didn't fit, where it's said apart from the steps (a thread marks the step failed): as a step otherwise.
  onRefused?: (issues: string[]) => void
}

// The one loop the studio's prompt and a build with no studio open both ask with: each try told what was wrong with the
// last, said as a step, up to MAX_ATTEMPTS.
export async function askUntilItFits<Answer, Passed>({
  ask,
  check,
  asking,
  onStep = () => {},
  onRefused = (issues) => onStep(`Didn’t fit: ${issues.join('; ')}`),
}: AskingUntilItFits<Answer, Passed>): Promise<{ answer: Answer; passed: Passed } | { issues: string[] }> {
  let attempt: Attempt<Answer> | undefined
  for (let tries = 0; tries < MAX_ATTEMPTS; tries++) {
    onStep(askingLabel(tries, asking))
    const answer = await ask(attempt)
    const checked = await check(answer)
    if ('passed' in checked) return { answer, passed: checked.passed }
    onRefused(checked.issues)
    attempt = { answer, issues: checked.issues }
  }
  return { issues: attempt!.issues }
}
