/**
 * A CSS value split into its parts on a separator (`,` between a shadow's layers, a space between a stop's colour and
 * position), but never inside brackets, so `rgba(0, 0, 0, 0.2)` stays whole. Parts are trimmed, empty ones dropped.
 */
export function splitCss(value: string | null | undefined, separator: ',' | ' '): string[] {
  const parts: string[] = []
  let depth = 0
  let part = ''
  for (const char of String(value ?? '')) {
    if (char === '(') depth++
    if (char === ')') depth--
    const splits = depth === 0 && (separator === ' ' ? /\s/.test(char) : char === separator)
    if (splits) {
      parts.push(part.trim())
      part = ''
    } else part += char
  }
  parts.push(part.trim())
  return parts.filter(Boolean)
}
