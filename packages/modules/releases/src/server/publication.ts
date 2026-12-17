import type { Definition, LayoutDefinition } from '@curlytail/core'
import type { Drawn, PublishBody } from '../types/index'

// The files a publication has (`createPublication`'s): its index and a file per widget, none climbing out of its folder.
const PUBLICATION_FILE = /^(?:index\.json|widgets\/[\w-]+\.[a-z0-9]+\.json)$/

const isRecord = (value: unknown): value is Record<string, any> => typeof value === 'object' && value !== null && !Array.isArray(value)

function parses(text: unknown): boolean {
  try {
    return typeof text === 'string' && isRecord(JSON.parse(text))
  } catch {
    return false
  }
}

function publicationProblem(publication: unknown): string | undefined {
  if (!isRecord(publication) || !isRecord(publication.index) || !isRecord(publication.files))
    return 'Send the publication to release: { index, files }.'
  const { index, files } = publication
  if (index.format !== 'blocks-index' || !Array.isArray(index.widgets) || !index.widgets.length) return 'A release has widgets: publish one at least.'
  const outside = Object.keys(files).find((path) => !PUBLICATION_FILE.test(path))
  if (outside) return `${outside} isn't a file a publication has: its index, and widgets/<id>.<hash>.json for each widget.`
  const missing = index.widgets.find((entry: { file?: unknown }) => typeof entry?.file !== 'string' || !parses(files[entry.file]))
  if (missing) return `The index names ${String(missing.file)}, which the publication hasn't got as JSON.`
  return undefined
}

const WEBVIEW_ID = /^[a-z0-9][a-z0-9-]{0,62}$/

function webviewsProblem(webviews: unknown): string | undefined {
  if (webviews === undefined) return undefined
  if (!isRecord(webviews)) return 'Send the webviews by id: { <webview>: { publication, layouts } }.'
  for (const [id, sent] of Object.entries(webviews)) {
    if (!WEBVIEW_ID.test(id)) return `"${id}" isn't a webview's id: lowercase letters, digits and dashes.`
    const problem = isRecord(sent) ? publicationProblem(sent.publication) : 'Send its publication.'
    if (problem) return `The ${id} webview: ${problem}`
  }
  return undefined
}

export function publishProblem(body: unknown): string | undefined {
  if (!isRecord(body)) return 'Send what to release: { publication, layouts, note }.'
  const problem = publicationProblem(body.publication) ?? webviewsProblem(body.webviews)
  if (problem) return problem
  if (body.note !== undefined && typeof body.note !== 'string') return 'A release’s note is text.'
  if (
    body.layouts !== undefined &&
    !(Array.isArray(body.layouts) && body.layouts.every((layout) => isRecord(layout) && typeof layout.id === 'string'))
  )
    return 'Send the layouts as a list, each with its id.'
  if (body.build !== undefined && typeof body.build !== 'string') return 'The build a page was opened with is its version, as text.'
  return undefined
}

// Only once `publishProblem` has passed it.
export const drawnBy = ({ publication, layouts }: Pick<PublishBody, 'publication' | 'layouts'>): Drawn => ({
  widgets: publication.index.widgets.map((entry) => JSON.parse(publication.files[entry.file]!) as Definition),
  layouts: layouts ?? ([] as LayoutDefinition[]),
})
