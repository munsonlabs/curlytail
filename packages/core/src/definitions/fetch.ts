import type { FetchSpec } from '../types'
import { readDataPath } from './paths'

// In seconds: the quickest a widget fetches again, so a slip of the keyboard can't hammer a server.
export const MIN_REFRESH_SECONDS = 5

const PLACEHOLDER = /\{\{\s*([^}]*?)\s*\}\}/g

const FETCHABLE = ['http:', 'https:', 'data:']

const fetchUrl = (template: string, data: unknown): string =>
  template.replace(PLACEHOLDER, (_, path: string) => {
    const value = path ? readDataPath(data, path) : undefined
    return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? encodeURIComponent(String(value)) : ''
  })

// A bound URL is used as the data gives it; a typed one has its `{{paths}}` filled in.
export function fetchSpecUrl(spec: FetchSpec | undefined, data: unknown): string | undefined {
  const bound = spec?.bind?.url
  if (typeof bound === 'string') {
    const value = readDataPath(data, bound)
    return typeof value === 'string' && value.trim() ? value.trim() : undefined
  }
  return typeof spec?.url === 'string' && spec.url ? fetchUrl(spec.url, data) : undefined
}

export function isFetchable(url: string): boolean {
  try {
    return FETCHABLE.includes(new URL(url.replace(PLACEHOLDER, 'x')).protocol)
  } catch {
    return false
  }
}
