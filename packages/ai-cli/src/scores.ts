import type { Evaluated, FeedScored } from '@curlytail/ai/node'
import type { LibraryScore } from '@curlytail/ai/requests'

const plural = (count: number, word: string, words = `${word}s`) => `${count} ${count === 1 ? word : words}`

const scoreInWords = (score: LibraryScore) =>
  `${plural(score.widgets, 'widget')}, ${plural(score.components, 'component')} used ${plural(score.componentUses, 'time')}, ${plural(score.variants, 'variant')}; draws ${score.kindsDrawn} of ${plural(score.kinds, 'kind')} and ${score.samplesDrawn} of ${plural(score.samples, 'sample')}; ${plural(score.repeatedPieces, 'repeated piece')} left`

// A feed's score as a line, or why it failed.
export const scoredInWords = (scored: FeedScored) =>
  'error' in scored
    ? `${scored.feed}: failed, ${scored.error.split('\n')[0]}`
    : `${scored.site} (${scored.feed}): ${scoreInWords(scored)}; ${plural(scored.tries, 'try', 'tries')}`

export const totalInWords = ({ total }: Evaluated) =>
  `Total, ${total.built} of ${plural(total.feeds, 'feed')} built: ${scoreInWords(total)}; ${plural(total.tries, 'try', 'tries')}`
