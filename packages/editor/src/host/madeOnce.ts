export function madeOnce() {
  const made = new Map<unknown, unknown>()
  return <Made>(key: unknown, make: () => Made): Made => {
    if (!made.has(key)) made.set(key, make())
    return made.get(key) as Made
  }
}
