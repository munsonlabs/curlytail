import { isRecord } from '@curlytail/core/definitions'
import { APP_ID } from './appId'
import type { AppJson, OrProblem } from './types/index'

export const APP_JSON_FORMAT = 1

// A version names a folder its scripts are kept in, so it starts with a letter or digit and has no slash.
const APP_VERSION = /^[A-Za-z0-9][\w.+-]*$/

const OPTIONAL = ['label', 'base', 'studio', 'preview'] as const

// Format 0 listed each webview by id, its page in the version's folder.
const pagesOf = (ids: string[], base = '') => Object.fromEntries(ids.map((id) => [id, `${base}webviews/${id}/`]))

const isText = (value: unknown): value is string => typeof value === 'string'

const allText = (value: unknown): value is string[] => Array.isArray(value) && value.every(isText)

// Only what's a page's address is kept.
function webviewsOf(json: Record<string, unknown>): Record<string, string> {
  if (allText(json.webviews)) return pagesOf(json.webviews, isText(json.base) ? json.base : undefined)
  if (!isRecord(json.webviews)) return {}
  return Object.fromEntries(Object.entries(json.webviews).filter(([, page]) => isText(page))) as Record<string, string>
}

// Each a query its page is previewed with; anything else is left out.
function webviewPreviewsOf(json: Record<string, unknown>): { webviewPreviews?: Record<string, string> } {
  if (!isRecord(json.webviewPreviews)) return {}
  const queries = Object.entries(json.webviewPreviews).filter(([, query]) => isText(query) && query.startsWith('?'))
  return queries.length ? { webviewPreviews: Object.fromEntries(queries) as Record<string, string> } : {}
}

const optionalOf = (json: Record<string, unknown>) => Object.fromEntries(OPTIONAL.filter((key) => isText(json[key])).map((key) => [key, json[key]]))

export function readAppJson(json: unknown, address: string): OrProblem<{ appJson: AppJson }> {
  if (!isRecord(json) || !isText(json.id) || !isText(json.version) || !allText(json.files))
    return { problem: `${address}/app.json isn't an app build's manifest ({ id, version, files }).` }
  if (!APP_ID.test(json.id)) return { problem: `${address}/app.json names its app "${json.id}": an id is lowercase letters, digits and dashes.` }
  if (!APP_VERSION.test(json.version))
    return { problem: `${address}/app.json names its version "${json.version}": a version is letters, digits, dots, dashes and pluses.` }
  const format = typeof json.format === 'number' ? json.format : 0
  if (format > APP_JSON_FORMAT)
    return { problem: `${address}/app.json is format ${format}, newer than this studio reads (${APP_JSON_FORMAT}): deploy the studio again.` }
  const name = isText(json.name) ? json.name : json.id
  return {
    appJson: {
      format,
      id: json.id,
      name,
      version: json.version,
      files: json.files,
      ...optionalOf(json),
      webviews: webviewsOf(json),
      ...webviewPreviewsOf(json),
    },
  }
}
