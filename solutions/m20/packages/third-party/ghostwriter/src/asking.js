/**
 * Asks up to `tries` times until `check` passes an answer. `ask(again, attempt)` answers try `attempt` (from 0), `again`
 * being what `retry(answer, issues)` made of the try before, nothing the first time. `check(answer)` says
 * `{ passed }`, or `{ issues }` when it won't do, which `refused` hears before the next try. Ends
 * `{ answer, passed }`, or `{ issues }`: why the last try didn't pass.
 */
export async function askUntilRight({ ask, check, retry, refused = () => {}, tries = 3 }) {
  if (!(tries >= 1)) throw new Error('[ghostwriter] askUntilRight asks at least once: tries is 1 or more')
  let again
  let issues
  for (let attempt = 0; attempt < tries; attempt++) {
    const answer = await ask(again, attempt)
    const checked = await check(answer, attempt)
    if ('passed' in checked) return { answer, passed: checked.passed }
    issues = checked.issues
    refused(issues)
    again = retry(answer, issues)
  }
  return { issues }
}
