/**
 * A change awaits its reads and writes, and another may start in between: two would read the same file, and the
 * second write would lose the first's. Wrapped, each starts once the one before has finished, failed or not.
 */
export function changeQueue() {
  let last = Promise.resolve()
  return (change) =>
    (...args) => {
      const turn = last.then(() => change(...args))
      last = turn.catch(() => undefined)
      return turn
    }
}
