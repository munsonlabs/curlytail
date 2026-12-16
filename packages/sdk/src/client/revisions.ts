import { DRAFTED_KINDS } from '../api/drafted'
import type { DraftedKind } from '../types/index'
import type { Requests } from './requests'

// The revision each library's kind was last read or saved at, sent back with its next save, so one made from an older
// copy than the server's is refused rather than written over someone else's work.
export function createRevisionTracker({ api }: Pick<Requests, 'api'>) {
  const last = new Map<string, number>()
  const keyOf = (library: string, kind: DraftedKind) => `${library}:${kind}`

  function saw<Answer>(library: string, kind: DraftedKind, answer: Answer): Answer {
    const revision = (answer as { revision?: unknown } | undefined)?.revision
    if (Number.isInteger(revision)) last.set(keyOf(library, kind), revision as number)
    return answer
  }

  // A change on the server answering every kind's (a snapshot restored): the next save of each goes from them.
  function sawAll(library: string, answer: { revisions?: Partial<Record<DraftedKind, number>> }) {
    for (const kind of DRAFTED_KINDS) saw(library, kind, { revision: answer.revisions?.[kind] })
  }

  const withRevision = (library: string, kind: DraftedKind, body: object) => {
    const revision = last.get(keyOf(library, kind))
    return revision === undefined ? body : { ...body, revision }
  }

  const read = async <Answer>(library: string, kind: DraftedKind, path: string) => saw(library, kind, await api<Answer>('GET', path))

  const save = async <Answer>(library: string, kind: DraftedKind, path: string, body: object) =>
    saw(library, kind, await api<Answer>('PUT', path, withRevision(library, kind, body)))

  return { read, save, sawAll }
}

export type RevisionTracker = ReturnType<typeof createRevisionTracker>
