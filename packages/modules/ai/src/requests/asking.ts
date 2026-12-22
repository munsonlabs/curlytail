import type { Checked } from '../types/index'

// How many times an answer gets to be put right before it's given up on, wherever it's asked for.
export const MAX_ATTEMPTS = 3

// Tries, as a log shows them: the first says what's asked, the rest that it's asking again.
const askingLabel = (tries: number, firstStep: string) => (tries ? `Asking again (${tries + 1} of ${MAX_ATTEMPTS})` : firstStep)

// What a try after the first is told: the answer that didn't fit, and why.
export interface Attempt<Answer> {
  answer: Answer
  problems: string[]
}

export interface AskingUntilItFits<Answer, Passed> {
  ask: (attempt: Attempt<Answer> | undefined) => Promise<Answer>
  // `advise` is true until advice has been given once, and never on the last try, which would give a good answer up.
  check: (answer: Answer, asked: { advise: boolean }) => Checked<Passed> | Promise<Checked<Passed>>
  // What's being asked for, said as the first try starts.
  firstStep: string
  onStep?: (step: string) => void
  // Why a try didn't fit, where it's said apart from the steps (a thread marks the step failed): as a step otherwise.
  onRefused?: (problems: string[]) => void
}

// The one loop the studio's prompt and a build with no studio open both ask with: each try told what was wrong with the
// last, said as a step, up to MAX_ATTEMPTS. What passed comes back with how many tries it took.
export async function askUntilItFits<Answer, Passed>({
  ask,
  check,
  firstStep,
  onStep = () => {},
  onRefused = (problems) => onStep(`Didn’t fit: ${problems.join('; ')}`),
}: AskingUntilItFits<Answer, Passed>): Promise<{ answer: Answer; passed: Passed; tries: number } | { problems: string[] }> {
  let attempt: Attempt<Answer> | undefined
  let advised = false
  for (let tries = 0; tries < MAX_ATTEMPTS; tries++) {
    onStep(askingLabel(tries, firstStep))
    const answer = await ask(attempt)
    const checked = await check(answer, { advise: !advised && tries < MAX_ATTEMPTS - 1 })
    if ('passed' in checked) return { answer, passed: checked.passed, tries: tries + 1 }
    advised ||= !!checked.advice
    onRefused(checked.problems)
    attempt = { answer, problems: checked.problems }
  }
  return { problems: attempt!.problems }
}
