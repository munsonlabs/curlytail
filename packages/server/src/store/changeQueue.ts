// A change awaits its reads and writes, and another may start in between: two would read the same file, and the second
// write would lose the first's. In turn, each starts once the one before has finished.
export function changeQueue() {
  let last: Promise<unknown> = Promise.resolve()
  return <Args extends unknown[], Result>(change: (...args: Args) => Promise<Result>) =>
    (...args: Args): Promise<Result> => {
      const turn = last.then(() => change(...args))
      last = turn.catch(() => undefined)
      return turn
    }
}

export type OneAtATime = ReturnType<typeof changeQueue>
