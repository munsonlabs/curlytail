import { unref } from 'vue'

/** A value path is `"<source>.<keys>"`, `"story.author.name"`, with a `!` in front to negate it: `"!story.isSaved"`. */
export function parsePath(path) {
  const negate = path.startsWith('!')
  const [source, ...keys] = (negate ? path.slice(1) : path).split('.')
  return { negate, source, keys }
}

/** Keys a path never reads: they'd reach into what every object is made from (`story.title.constructor`), not the data. */
const UNREADABLE = new Set(['__proto__', 'constructor', 'prototype'])

/** What `keys` reach in `value`, through any refs on the way: undefined as soon as one isn't there. */
export function readPath(value, keys) {
  let current = unref(value)
  for (const key of keys) {
    if (current == null || UNREADABLE.has(key)) return undefined
    current = unref(current[key])
  }
  return current
}

/** An `on` binding as `{ action, arg }`: a path alone (`"actions.open"`) is an action with no argument. */
export function parseAction(binding) {
  return typeof binding === 'string' ? { action: binding } : binding
}
