import type { Plugin } from 'vite'

// Vue's plugin keeps what it's read of each `.vue` file for the whole process, the id of its scoped styles worked out
// from the build's root. Two builds with other roots reading one file at once give its styles the other's id, and none
// of them apply. So builds given one `takingTurns()` take turns: each reads its modules, start to end, with no other.
export function takingTurns(): () => Plugin {
  let lastTurn = Promise.resolve()
  return () => {
    let endTurn = () => {}
    return {
      name: 'curlytail:taking-turns',
      async buildStart() {
        const before = lastTurn
        lastTurn = new Promise((resolve) => (endTurn = resolve))
        await before
      },
      buildEnd() {
        endTurn()
      },
    }
  }
}
