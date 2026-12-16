import { isRecord } from '../definitions/isRecord'
import { NAME_PATTERN, NAME_RULE } from '../definitions/names'
import type { Reader } from '../types'

const isOrigin = (given: unknown): boolean => typeof given === 'string' && URL.canParse(given) && new URL(given).origin === given

function readerProblem(name: string, reader: Reader): string | undefined {
  const named = `reader "${name}"`
  if (typeof reader !== 'object' || reader === null) return `${named} is { label, origins, headers, read }`
  for (const hook of ['headers', 'read'] as const)
    if (reader[hook] !== undefined && typeof reader[hook] !== 'function') return `${named}'s ${hook} is a function`
  if (!reader.headers && !reader.read) return `${named} needs headers, read, or both`
  if (reader.origins !== undefined && !(Array.isArray(reader.origins) && reader.origins.every(isOrigin)))
    return `${named}'s origins are each an origin alone, as https://api.example.com`
  // A widget's address can come from an item's data, so headers (a login, say) go only where the app says.
  if (reader.headers && !reader.origins?.length) return `${named} sends headers, so needs the origins it sends them to`
  if (reader.label !== undefined && typeof reader.label !== 'string') return `${named}'s label is words`
  return undefined
}

// No prototype, so `readers[name]` finds only a kit's own, never `toString`.
export function checkedReaders(given: Record<string, Reader> = {}): Record<string, Reader> {
  if (!isRecord(given)) throw new Error('[curlytail] readers are by name: { feed: { headers, read } }')
  const readers: Record<string, Reader> = Object.create(null)
  for (const [name, reader] of Object.entries(given)) {
    if (!NAME_PATTERN.test(name)) throw new Error(`[curlytail] reader "${name}" needs ${NAME_RULE}`)
    const problem = readerProblem(name, reader)
    if (problem) throw new Error(`[curlytail] ${problem}`)
    readers[name] = reader
  }
  return readers
}
