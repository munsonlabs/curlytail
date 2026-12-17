import type { DiffLine } from './LineDiff.types'

const linesOf = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'))

// The longest run of lines both share, from the end back, so the walk forward picks what stays.
function sharedFrom(before: string[], after: string[]): number[][] {
  const shared = Array.from({ length: before.length + 1 }, () => Array.from<number>({ length: after.length + 1 }).fill(0))
  for (let at = before.length - 1; at >= 0; at--)
    for (let to = after.length - 1; to >= 0; to--)
      shared[at]![to] = before[at] === after[to] ? shared[at + 1]![to + 1]! + 1 : Math.max(shared[at + 1]![to]!, shared[at]![to + 1]!)
  return shared
}

// Each line kept, gone or new, in order; what's gone before what's new where both change.
export function lineDiff(beforeText: string, afterText: string): DiffLine[] {
  const before = linesOf(beforeText)
  const after = linesOf(afterText)
  const shared = sharedFrom(before, after)
  const lines: DiffLine[] = []
  let at = 0
  let to = 0
  while (at < before.length || to < after.length) {
    if (at < before.length && to < after.length && before[at] === after[to]) {
      lines.push({ kind: 'same', text: before[at]! })
      at++
      to++
    } else if (to >= after.length || (at < before.length && shared[at + 1]![to]! >= shared[at]![to + 1]!))
      lines.push({ kind: 'removed', text: before[at++]! })
    else lines.push({ kind: 'added', text: after[to++]! })
  }
  return lines
}

// A run of unchanged lines longer than `context` either side of a change is folded to how many there are.
export function foldUnchanged(lines: DiffLine[], context: number): DiffLine[] {
  const changed = lines.flatMap((line, at) => (line.kind === 'same' ? [] : [at]))
  const near = (at: number) => changed.some((change) => Math.abs(change - at) <= context)
  const folded: DiffLine[] = []
  for (const [at, line] of lines.entries()) {
    if (line.kind !== 'same' || near(at)) folded.push(line)
    else if (folded.at(-1)?.kind === 'folded') folded.at(-1)!.count! += 1
    else folded.push({ kind: 'folded', text: '', count: 1 })
  }
  return folded
}
