import type { Bridge } from 'example-bridge'

export const bridgeOf = (context: unknown) => context as Bridge | undefined

// The address a story gives, made whole against the page: one the browser can't read is passed on as it's written.
export function wholeAddress(address: string): string {
  try {
    return new URL(address, globalThis.location?.href).href
  } catch {
    return address
  }
}
