// The files `createPublication` makes: its index and a file per widget, none climbing out of its folder.
const PUBLICATION_FILE = /^(?:index\.json|widgets\/[\w-]+\.[a-z0-9]+\.json)$/

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)

function parses(text) {
  try {
    return typeof text === 'string' && isRecord(JSON.parse(text))
  } catch {
    return false
  }
}

/** What's wrong with what was sent to release, in a sentence; nothing when it's a publication with a widget at least. */
export function publishProblem(body) {
  const publication = body?.publication
  if (!isRecord(publication) || !isRecord(publication.index) || !isRecord(publication.files))
    return 'Send the publication to release: { publication: { index, files }, note }.'
  const { index, files } = publication
  if (index.format !== 'blocks-index' || !Array.isArray(index.widgets) || !index.widgets.length) return 'A release has widgets: publish one at least.'
  const outside = Object.keys(files).find((path) => !PUBLICATION_FILE.test(path))
  if (outside) return `${outside} isn't a file a publication has: its index, and widgets/<id>.<hash>.json for each widget.`
  const missing = index.widgets.find((entry) => typeof entry?.file !== 'string' || !parses(files[entry.file]))
  if (missing) return `The index names ${String(missing.file)}, which the publication hasn't got as JSON.`
  if (body.note !== undefined && typeof body.note !== 'string') return 'A release’s note is text.'
  return undefined
}
