import { isRecord, layoutShapeProblems } from '@curlytail/core/definitions'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import type { Drawn, PublishBody } from '../types/index'

// The files a publication has (`createPublication`'s): its index, a file per widget and its bundle, none climbing out of
// its folder.
const PUBLICATION_FILE = /^(?:index\.json|library\.[a-z0-9]+\.json|widgets\/[\w-]+\.[a-z0-9]+\.json)$/

function parsed(text: unknown): unknown {
  try {
    return typeof text === 'string' ? JSON.parse(text) : undefined
  } catch {
    return undefined
  }
}

// A loader draws a small library from its bundle, so the bundle carries each widget just as its file, which is checked.
function bundleProblem(index: Record<string, unknown>, files: Record<string, unknown>): string | undefined {
  if (index.bundle === undefined) return undefined
  const { file, bytes } = isRecord(index.bundle) ? index.bundle : {}
  const bundled = typeof file === 'string' && typeof bytes === 'number' ? parsed(files[file]) : undefined
  const entries = index.widgets as { file: string }[]
  if (!isRecord(bundled) || entries.some((entry) => JSON.stringify(bundled[entry.file]) !== files[entry.file]))
    return 'The index’s bundle has to be in the publication, { file, bytes }, with each widget as its own file has it.'
  return undefined
}

function publicationProblem(publication: unknown): string | undefined {
  if (!isRecord(publication) || !isRecord(publication.index) || !isRecord(publication.files))
    return 'Send the publication to release: { index, files }.'
  const { index, files } = publication
  if (index.format !== 'blocks-index' || !Array.isArray(index.widgets) || !index.widgets.length) return 'A release has widgets: publish one at least.'
  if (index.extensions !== undefined && !(Array.isArray(index.extensions) && index.extensions.every((path) => typeof path === 'string')))
    return 'The index’s extensions are a list of the folders they’re kept in.'
  const outside = Object.keys(files).find((path) => !PUBLICATION_FILE.test(path))
  if (outside) return `${outside} isn't a file a publication has: its index, widgets/<id>.<hash>.json for each widget, and library.<hash>.json.`
  const missing = index.widgets.find((entry: { file?: unknown }) => typeof entry?.file !== 'string' || !isRecord(parsed(files[entry.file])))
  if (missing) return `The index names ${String(missing.file)}, which the publication hasn't got as JSON.`
  return bundleProblem(index, files)
}

// Each a layout's shape, so what reads them as layouts as it's written and checked can.
function layoutsProblem(layouts: unknown): string | undefined {
  if (layouts === undefined) return undefined
  if (!Array.isArray(layouts)) return 'Send the layouts as a list, each with its id.'
  for (const layout of layouts) {
    if (!isRecord(layout) || typeof layout.id !== 'string') return 'Send the layouts as a list, each with its id.'
    const [problem] = layoutShapeProblems(layout)
    if (problem) return `The ${layout.id} layout: ${problem.message}.`
  }
  return undefined
}

const WEBVIEW_ID = /^[a-z0-9][a-z0-9-]{0,62}$/

function webviewsProblem(webviews: unknown): string | undefined {
  if (webviews === undefined) return undefined
  if (!isRecord(webviews)) return 'Send the webviews by id: { <webview>: { publication, layouts } }.'
  for (const [id, sent] of Object.entries(webviews)) {
    if (!WEBVIEW_ID.test(id)) return `"${id}" isn't a webview's id: lowercase letters, digits and dashes.`
    const problem = isRecord(sent) ? (publicationProblem(sent.publication) ?? layoutsProblem(sent.layouts)) : 'Send its publication.'
    if (problem) return `The ${id} webview: ${problem}`
  }
  return undefined
}

export function publishProblem(body: unknown): string | undefined {
  if (!isRecord(body)) return 'Send what to release: { publication, layouts, note }.'
  const problem = publicationProblem(body.publication) ?? webviewsProblem(body.webviews)
  if (problem) return problem
  if (body.note !== undefined && typeof body.note !== 'string') return 'A release’s note is text.'
  const layouts = layoutsProblem(body.layouts)
  if (layouts) return layouts
  if (body.build !== undefined && typeof body.build !== 'string') return 'The build a page was opened with is its version, as text.'
  return undefined
}

// Only once `publishProblem` has passed it.
export const drawnBy = ({ publication, layouts }: Pick<PublishBody, 'publication' | 'layouts'>): Drawn => ({
  widgets: publication.index.widgets.map((entry) => JSON.parse(publication.files[entry.file]!) as Definition),
  layouts: layouts ?? ([] as LayoutDefinition[]),
})
