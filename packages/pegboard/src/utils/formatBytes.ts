const UNITS = ['KB', 'MB', 'GB']

/** How big a file is, as a reader counts it: `912 B`, `2.9 KB`, `1.4 MB`. */
export function formatBytes(bytes: number): string {
  let size = Math.max(0, Math.round(bytes))
  if (size < 1024) return `${size} B`
  let unit = -1
  while (size >= 1024 && unit < UNITS.length - 1) {
    size /= 1024
    unit++
  }
  return `${size.toFixed(1)} ${UNITS[unit]}`
}
