import type { Moment, WhenStyle } from '../types/feedback'

const STYLES: Record<WhenStyle, Intl.DateTimeFormatOptions> = {
  /** 27 Nov 2026, 16:52 */
  moment: { dateStyle: 'medium', timeStyle: 'short' },
  /** 27 November */
  day: { day: 'numeric', month: 'long' },
  /** 16:52:08 */
  time: { timeStyle: 'medium' },
}

/**
 * When something happened, for a reader, in their own locale: `moment` (the default, a date and a time), `day`, or
 * `time`. Nothing, as an empty string, for no date.
 */
export function formatWhen(when: Moment | null | undefined, style: WhenStyle = 'moment'): string {
  if (when === undefined || when === null || when === '') return ''
  return new Date(when).toLocaleString(undefined, STYLES[style] ?? STYLES.moment)
}
