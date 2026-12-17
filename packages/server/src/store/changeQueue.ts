import type { Storage } from '../types/index'

// The key changes take turns on in storage that can lock one (R2's, which many Workers share).
export const CHANGE_LOCK = '.change-lock'

// A change awaits its reads and writes, and another may start in between: two would read the same file, and the second
// write would lose the first's. In turn, each starts once the one before has finished, in this process and, over
// storage that can lock, in every other.
export function changeQueue(storage?: Pick<Storage, 'lock'>) {
  let last: Promise<unknown> = Promise.resolve()

  async function held<Result>(change: () => Promise<Result>): Promise<Result> {
    if (!storage?.lock) return change()
    const letGo = await storage.lock(CHANGE_LOCK)
    try {
      return await change()
    } finally {
      await letGo()
    }
  }

  return <Args extends unknown[], Result>(change: (...args: Args) => Promise<Result>) =>
    (...args: Args): Promise<Result> => {
      const turn = last.then(() => held(() => change(...args)))
      last = turn.catch(() => undefined)
      return turn
    }
}

export type OneAtATime = ReturnType<typeof changeQueue>
