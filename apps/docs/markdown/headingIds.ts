// What a heading's anchor is made of: its words, lower case, with only letters, digits, `-` and `_` kept.
const LEFT_OUT = /[^\p{L}\p{N}\s_-]/gu

/**
 * Each heading's anchor on a page, as the site has always made them, so links to one keep working: `What it is` is
 * `what-it-is`, `` `@curlytail/core` `` is `curlytailcore`, one starting with a digit starts `_`, and a second
 * heading of the same words gets `-1`.
 */
export function headingIds() {
  const used = new Map<string, number>()
  return (text: string): string => {
    const base = text.toLowerCase().trim().replace(LEFT_OUT, '').replace(/\s/g, '-')
    const id = /^\d/.test(base) ? `_${base}` : base
    const times = used.get(id) ?? 0
    used.set(id, times + 1)
    return times ? `${id}-${times}` : id
  }
}
