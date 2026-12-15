import { unref } from 'vue'
import type { ActionBinding, ParsedAction, ParsedPath } from '../types'

export const withoutNot = (path: string): string => (path.startsWith('!') ? path.slice(1) : path)

export function parsePath(path: string): ParsedPath {
  const bare = withoutNot(path)
  const [source, ...keys] = bare.split('.')
  return { negate: bare !== path, source, keys }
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

export const readDataPath = (data: unknown, path: string): unknown => readPath(data, path.split('.'))

export const parseAction = (binding: ActionBinding): ParsedAction => (typeof binding === 'string' ? { action: binding } : binding)
