const MINUTE = 60_000
const DAY = 1440

// "2 hours ago" within `days`, a short date after that, in the page's language.
export function timeAgo(date: string, days = 7, now = Date.now()): string {
  const then = new Date(date)
  const minutes = (now - then.getTime()) / MINUTE
  if (days > 0 && minutes / DAY <= days) {
    const ago = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
    if (minutes < 1) return ago.format(0, 'second')
    if (minutes < 60) return ago.format(-Math.floor(minutes), 'minute')
    if (minutes < DAY) return ago.format(-Math.floor(minutes / 60), 'hour')
    return ago.format(-Math.floor(minutes / DAY), 'day')
  }
  const sameYear = then.getFullYear() === new Date(now).getFullYear()
  return then.toLocaleDateString(undefined, sameYear ? { day: 'numeric', month: 'short' } : { month: 'short', year: 'numeric' })
}
