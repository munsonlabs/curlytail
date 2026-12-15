import { unref } from 'vue'
import type { ActionBinding, ParsedAction, ParsedPath } from '../types'

export function parsePath(path: string): ParsedPath {
  const negate = path.startsWith('!')
  const [source, ...keys] = (negate ? path.slice(1) : path).split('.')
  return { negate, source, keys }
}

// They reach what every object is made from (`story.title.constructor` is `String`), never the data.
const UNREADABLE = new Set(['__proto__', 'constructor', 'prototype'])

export function readPath(value: unknown, keys: readonly string[]): unknown {
  let current = unref(value)
  for (const key of keys) {
    if (current == null || UNREADABLE.has(key)) return undefined
    current = unref((current as Record<string, unknown>)[key])
  }
  return current
}

export const parseAction = (binding: ActionBinding): ParsedAction => (typeof binding === 'string' ? { action: binding } : binding)
