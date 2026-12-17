/** A value that loads nothing: a style written in a widget never fetches an image or runs an expression. */
export const isStyleValue = (value) =>
  (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.trim() !== '' && !/(url|expression|image-set)\s*\(/i.test(value))

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

/** `styles`' usable values, added to `into`. */
function usable(styles, into = {}) {
  if (!isRecord(styles)) return into
  for (const [property, value] of Object.entries(styles)) if (isStyleValue(value)) into[property] = value
  return into
}

/** A node's `style`, then each `styleWhen` rule's whose test `holds`, in order: a later rule over an earlier. */
export function nodeStyle(node, holds) {
  const merged = usable(node.style)
  for (const rule of Array.isArray(node.styleWhen) ? node.styleWhen : []) if (isRecord(rule) && rule.if && holds(rule.if)) usable(rule.style, merged)
  return merged
}
