// A page whose storage is blocked (some private windows) keeps nothing, reads nothing, and carries on.
export const pageStorage = {
  get(key: string): string | null {
    try {
      return globalThis.localStorage?.getItem(key) ?? null
    } catch {
      return null
    }
  },
  set(key: string, value: string): void {
    try {
      globalThis.localStorage?.setItem(key, value)
    } catch {
      // Not kept: the page may not write its storage.
    }
  },
}
