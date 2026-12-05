import { formatWhen } from '../../../../utils/formatWhen'
import type { Moment } from '../../../../types/feedback'
import type { SavedVersion } from './VersionHistory.types'

const sameDay = (one: Moment, other: Moment) => new Date(one).toDateString() === new Date(other).toDateString()
const clock = (when: Moment) => new Date(when).toLocaleTimeString(undefined, { timeStyle: 'short' })

/**
 * When a version was saved: `16 Nov 2026, 09:00`, or `16 Nov 2026, 09:00 to 09:04` for one a burst of saves kept
 * updating (its `updatedAt`), the end's date too when it's another day's.
 */
export function versionWhen(version: SavedVersion): string {
  const { at, updatedAt } = version
  if (!updatedAt || new Date(updatedAt).getTime() === new Date(at).getTime()) return formatWhen(at)
  return `${formatWhen(at)} to ${sameDay(at, updatedAt) ? clock(updatedAt) : formatWhen(updatedAt)}`
}

/**
 * What a version's row says: its `title` (its label, or when it was saved for one without), and the `byline` under or
 * after it (who saved it, its detail, and when, for one whose title is its label), nothing in it left out.
 */
export function versionLines(version: SavedVersion): { title: string; byline: string } {
  const when = versionWhen(version)
  if (!version.label) return { title: when, byline: [version.author, version.detail].filter(Boolean).join(' · ') }
  return { title: version.label, byline: [version.author, version.detail, when].filter(Boolean).join(' · ') }
}
