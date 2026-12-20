import type { Flash } from 'example-bridge'

// The flashes still showing: each until it `expires`.
export function activeFlashes(flashes: Record<string, Flash> = {}, now = Date.now()): { key: string; text: string }[] {
  return Object.entries(flashes).flatMap(([key, flash]) => {
    const text = typeof flash === 'string' ? flash : flash.text
    const expires = typeof flash === 'string' ? undefined : flash.expires
    return !text || (expires && Date.parse(expires) <= now) ? [] : [{ key, text }]
  })
}
