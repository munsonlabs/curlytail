export const TIME_FORMATS = ['relative', 'compact', 'date', 'time', 'datetime', 'schedule', 'day', 'month', 'weekday'] as const

export type TimeFormat = (typeof TIME_FORMATS)[number]

export interface TimeOptions {
  timeZone?: string
  now?: number
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// No locale given: each is the reader's own.
const FORMATS: Partial<Record<TimeFormat, Intl.DateTimeFormatOptions>> = {
  date: { dateStyle: 'medium' },
  time: { timeStyle: 'short' },
  datetime: { dateStyle: 'medium', timeStyle: 'short' },
  schedule: { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' },
  day: { day: 'numeric' },
  month: { month: 'short' },
  weekday: { weekday: 'short' },
}

const formatted = (date: Date, options: Intl.DateTimeFormatOptions, timeZone: string | undefined): string =>
  new Intl.DateTimeFormat(undefined, { ...options, timeZone }).format(date)

const dayOf = (date: Date, timeZone: string | undefined): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

// "3 hours ago" within a week; a date before that, or for one still to come.
function relative(date: Date, now: number, timeZone: string | undefined): string {
  const elapsed = now - date.getTime()
  if (elapsed > 7 * DAY || elapsed < 0) return formatted(date, FORMATS.date!, timeZone)
  const words = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  if (elapsed < MINUTE) return words.format(0, 'second')
  if (elapsed < HOUR) return words.format(-Math.floor(elapsed / MINUTE), 'minute')
  if (elapsed < DAY) return words.format(-Math.floor(elapsed / HOUR), 'hour')
  return words.format(-Math.floor(elapsed / DAY), 'day')
}

// "now" within the hour, "3h" later the same day, its day and month ("30.10") before that.
function compact(date: Date, now: number, timeZone: string | undefined): string {
  const elapsed = now - date.getTime()
  if (elapsed >= 0 && elapsed < HOUR) return 'now'
  if (elapsed >= 0 && dayOf(date, timeZone) === dayOf(new Date(now), timeZone)) return `${Math.floor(elapsed / HOUR)}h`
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone, day: '2-digit', month: '2-digit' }).formatToParts(date)
  return ['day', 'month'].map((type) => parts.find((part) => part.type === type)?.value).join('.')
}

// An unknown zone throws in Intl; the reader's own is the better answer.
function knownZone(timeZone: string | undefined): string | undefined {
  if (!timeZone) return undefined
  try {
    new Intl.DateTimeFormat(undefined, { timeZone })
    return timeZone
  } catch {
    return undefined
  }
}

export function toDate(value: unknown): Date | undefined {
  if (typeof value !== 'string' && typeof value !== 'number' && !(value instanceof Date)) return undefined
  if (value === '') return undefined
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? undefined : date
}

export function formatTime(value: unknown, format: string, { timeZone, now = Date.now() }: TimeOptions = {}): string {
  const date = toDate(value)
  if (!date) return ''
  const zone = knownZone(timeZone)
  if (format === 'compact') return compact(date, now, zone)
  const options = FORMATS[format as TimeFormat]
  return options ? formatted(date, options, zone) : relative(date, now, zone)
}
