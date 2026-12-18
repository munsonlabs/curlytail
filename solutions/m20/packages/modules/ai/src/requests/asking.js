import { askUntilRight } from '@munsonlabs/ghostwriter/asking'

/** How many times an answer gets to be put right before it's given up on, wherever it's asked for. */
export const MAX_ATTEMPTS = 3

/** A try, as a log shows it: the first says what's asked, the rest that it's asking again. */
export const askingLabel = (attempt, first) => (attempt ? `Asking again (${attempt + 1} of ${MAX_ATTEMPTS})` : first)

/**
 * The one loop the studio's prompt and a build with no studio open both ask with. `ask(attempt)` is told, after the
 * first try, `{ answer, issues }`: the answer that didn't fit and why. Each try is said to `onStep`, and why one didn't
 * fit to `onRefused` (a step too, unless it's given), up to `MAX_ATTEMPTS`.
 */
export function askUntilItFits({ ask, check, asking, onStep = () => {}, onRefused = (issues) => onStep(`Didn’t fit: ${issues.join('; ')}`) }) {
  return askUntilRight({
    ask: (attempt, tries) => (onStep(askingLabel(tries, asking)), ask(attempt)),
    check,
    retry: (answer, issues) => ({ answer, issues }),
    refused: onRefused,
    tries: MAX_ATTEMPTS,
  })
}
