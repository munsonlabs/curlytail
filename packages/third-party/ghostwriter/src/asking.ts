/**
 * Asking a model until its answer passes, each try told what was wrong with the one before: nothing here needs Node, so
 * a page, a Worker or a server asks the same way, with the same number of tries.
 */

/** What a check says of an answer: it passed, with what it made of it, or why it won't do. */
export type Checked<Passed, Issues> = { passed: Passed } | { issues: Issues }

/** How the asking ended: an answer that passed, or why the last try didn't. */
export type AskedUntilRight<Answer, Passed, Issues> = { answer: Answer; passed: Passed } | { issues: Issues }

export interface AskUntilRightOptions<Answer, Passed, Issues, Again> {
  /** Try `attempt` (from 0): `again` is what `retry` made of the try before, nothing the first time. */
  ask: (again: Again | undefined, attempt: number) => Promise<Answer>
  check: (answer: Answer, attempt: number) => Checked<Passed, Issues> | Promise<Checked<Passed, Issues>>
  /** What the next try is told: the answer that didn't pass, and why. */
  retry: (answer: Answer, issues: Issues) => Again
  /** Hears why a try didn't pass, before the next is asked. */
  refused?: (issues: Issues) => void
  tries?: number
}

/** Asks up to `tries` times (3), until `check` passes an answer. */
export async function askUntilRight<Answer, Passed, Issues, Again>({
  ask,
  check,
  retry,
  refused = () => {},
  tries = 3,
}: AskUntilRightOptions<Answer, Passed, Issues, Again>): Promise<AskedUntilRight<Answer, Passed, Issues>> {
  if (!(tries >= 1)) throw new Error('[ghostwriter] askUntilRight asks at least once: tries is 1 or more')
  let again: Again | undefined
  let issues: Issues | undefined
  for (let attempt = 0; attempt < tries; attempt++) {
    const answer = await ask(again, attempt)
    const checked = await check(answer, attempt)
    if ('passed' in checked) return { answer, passed: checked.passed }
    issues = checked.issues
    refused(issues)
    again = retry(answer, issues)
  }
  return { issues: issues as Issues }
}
