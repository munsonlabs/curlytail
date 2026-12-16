import type { AppJson, Read } from './types/index'

export const APP_JSON_FORMAT = 1

// What's published for an app is kept under its id, which the server takes only as letters, digits and dashes.
const APP_ID = /^[a-z0-9-]+$/

const OPTIONAL = ['label', 'base', 'studio', 'preview'] as const

// Format 0 listed each webview by id, its page in the version's folder.
const pagesOf = (ids: string[], base = '') => Object.fromEntries(ids.map((id) => [id, `${base}webviews/${id}/`]))

function webviewsOf(json: any): Record<string, string> {
  if (Array.isArray(json.webviews)) return pagesOf(json.webviews, json.base)
  return typeof json.webviews === 'object' && json.webviews !== null ? json.webviews : {}
}

const optionalOf = (json: any) => Object.fromEntries(OPTIONAL.filter((key) => typeof json[key] === 'string').map((key) => [key, json[key]]))

export function readAppJson(json: any, address: string): Read<{ appJson: AppJson }> {
  if (typeof json?.id !== 'string' || typeof json.version !== 'string' || !Array.isArray(json.files))
    return { problem: `${address}/app.json isn't an app build's manifest ({ id, version, files }).` }
  if (!APP_ID.test(json.id)) return { problem: `${address}/app.json names its app "${json.id}": an id is letters, digits and dashes.` }
  const format = typeof json.format === 'number' ? json.format : 0
  if (format > APP_JSON_FORMAT)
    return { problem: `${address}/app.json is format ${format}, newer than this studio reads (${APP_JSON_FORMAT}): deploy the studio again.` }
  const name = typeof json.name === 'string' ? json.name : json.id
  return { appJson: { format, id: json.id, name, version: json.version, files: json.files, ...optionalOf(json), webviews: webviewsOf(json) } }
}
