import { NAME_PATTERN, NAME_RULE } from '../definitions/scope'
import type { Reader } from '../types'

function readerProblem(reader: Reader): string | undefined {
  if (typeof reader !== 'object' || reader === null) return 'is { label, headers, read }'
  for (const hook of ['headers', 'read'] as const)
    if (reader[hook] !== undefined && typeof reader[hook] !== 'function') return `'s ${hook} is a function`
  if (!reader.headers && !reader.read) return 'needs headers, read, or both'
  if (reader.label !== undefined && typeof reader.label !== 'string') return "'s label is words"
  return undefined
}

// No prototype, so `readers[name]` finds only a kit's own, never `toString`.
export function checkedReaders(given: Record<string, Reader> = {}): Record<string, Reader> {
  if (typeof given !== 'object' || given === null || Array.isArray(given))
    throw new Error('[curlytail] readers are by name: { feed: { headers, read } }')
  const readers: Record<string, Reader> = Object.create(null)
  for (const [name, reader] of Object.entries(given)) {
    if (!NAME_PATTERN.test(name)) throw new Error(`[curlytail] reader "${name}" needs ${NAME_RULE}`)
    const problem = readerProblem(reader)
    if (problem) throw new Error(`[curlytail] reader "${name}"${problem.startsWith("'") ? '' : ' '}${problem}`)
    readers[name] = reader
  }
  return readers
}
