/** Something made once for each key, and the same one after. */
export function madeOnce() {
  const made = new Map()
  return (key, make) => {
    if (!made.has(key)) made.set(key, make())
    return made.get(key)
  }
}
