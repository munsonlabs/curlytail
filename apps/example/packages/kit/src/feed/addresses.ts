// An address relative to where it's read from: `./`, `../` or `/`, and nothing with a space in it.
const RELATIVE = /^(?:\.\.?\/|\/)\S*$/

// `value` with every relative address in it made whole against `base`, where it was read from: in a list or an
// object too, so a feed read away from its own domain (in the studio, say) still points at its pictures.
export function wholeAddresses(value: unknown, base: string | undefined): unknown {
  if (!base) return value
  if (typeof value === 'string') return RELATIVE.test(value) ? new URL(value, base).href : value
  if (Array.isArray(value)) return value.map((item) => wholeAddresses(item, base))
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, wholeAddresses(item, base)]))
  return value
}

// The address a story gives, made whole against the page: one the browser can't read is passed on as it's written.
export function wholeAddress(address: string): string {
  try {
    return new URL(address, globalThis.location?.href).href
  } catch {
    return address
  }
}
