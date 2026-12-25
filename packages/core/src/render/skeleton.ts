import type { InjectionKey, Ref } from 'vue'
import { testPaths } from '../definitions/match'
import { parsePath } from '../definitions/paths'
import type { PropSpec, TreeNode } from '../types'

export const SKELETON: InjectionKey<Readonly<Ref<boolean>>> = Symbol('curlytail-skeleton')

// Words of no glyph a reader sees that aren't spaces, so a block drawing them keeps its line and a check for blank
// words doesn't drop it.
const BLANK_WORDS = '⠀'.repeat(14)

const WAITING_ROWS = [{}, {}, {}]

// The fetches a node reads the answer of, by a binding or its `if`. One reading `.loading` or `.failed` alone says
// what to show meanwhile itself.
export function answersRead(node: TreeNode): string[] {
  const paths = [...Object.values(node.bind ?? {}), ...testPaths(node.if)]
  const names = paths.map(parsePath).flatMap(({ source, keys }) => (source === 'fetch' && keys[1] === 'data' && keys[0] ? [keys[0]] : []))
  return [...new Set(names)]
}

// What a bound prop holds while its answer is out: a few rows for one bound to a list (a Repeat's items), words of no
// glyph for one bound to words, or what the node says otherwise.
export function waitingValue(spec: PropSpec | undefined, given: unknown): unknown {
  const takes = spec?.accepts ?? []
  if (spec?.type === 'list' || (takes.includes('list') && !takes.includes('string'))) return WAITING_ROWS
  if (spec?.type === 'string' || takes.includes('string')) return BLANK_WORDS
  return given ?? spec?.default ?? null
}
