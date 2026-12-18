const KINDS = ['drafts', 'theme', 'layouts']

/**
 * The revision each library's drafts, look and layouts were last read or saved at, sent back with the next save, so
 * one made from an older copy than the server's is refused rather than written over someone else's work.
 */
export function createRevisions({ api }) {
  const last = new Map()
  const keyOf = (library, kind) => `${library}:${kind}`

  function saw(library, kind, answer) {
    if (Number.isInteger(answer?.revision)) last.set(keyOf(library, kind), answer.revision)
    return answer
  }

  // A snapshot restored changes every kind: the next save of each goes on from the revisions it answered.
  const sawAll = (library, answer) => KINDS.forEach((kind) => saw(library, kind, { revision: answer.revisions?.[kind] }))

  function withRevision(library, kind, body) {
    const revision = last.get(keyOf(library, kind))
    return revision === undefined ? body : { ...body, revision }
  }

  const read = async (library, kind, path) => saw(library, kind, await api('GET', path))
  const save = async (library, kind, path, body) => saw(library, kind, await api('PUT', path, withRevision(library, kind, body)))

  return { read, save, sawAll }
}
