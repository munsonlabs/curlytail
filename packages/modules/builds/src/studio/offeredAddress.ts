import { trimmed } from '../appList'

// The server's suggestion (an app's dev install), else where most libraries have theirs, else none.
export function addressToOffer(suggested: string | undefined, addresses: readonly (string | undefined)[]): string {
  if (suggested) return trimmed(suggested)
  const counts = new Map<string, number>()
  for (const address of addresses) if (address) counts.set(address, (counts.get(address) ?? 0) + 1)
  return [...counts].sort((one, other) => other[1] - one[1])[0]?.[0] ?? ''
}
