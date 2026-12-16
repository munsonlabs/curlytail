import type { Definition, FetchSpec, Kit, Problem } from '../types'
import { readDataPath } from './paths'
import { NAME_PATTERN, NAME_RULE } from './scope'

// In seconds: the quickest a widget fetches again, so a slip of the keyboard can't hammer a server.
export const MIN_EVERY = 5

const PLACEHOLDER = /\{\{\s*([^}]*?)\s*\}\}/g

const DATA_PATH = /^[\w-]+(\.[\w-]+)*$/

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

function urlProblems(spec: FetchSpec): string[] {
  const bound = spec.bind?.url
  if (bound !== undefined && spec.url !== undefined) return ['has a URL and a bound one: keep one']
  if (bound !== undefined)
    return typeof bound === 'string' && DATA_PATH.test(bound) ? [] : [`binds its URL to "${String(bound)}", not a path into the data`]
  if (typeof spec.url !== 'string' || !spec.url.trim()) return ['needs a URL']
  return isFetchable(spec.url) ? [] : [`needs a whole http or https URL, not "${spec.url}"`]
}

function readerProblems(spec: FetchSpec, kit: Kit): string[] {
  if (spec.reader === undefined) return []
  if (typeof spec.reader !== 'string' || !spec.reader) return ['names its reader by name']
  return Object.hasOwn(kit.readers, spec.reader) ? [] : [`reads through "${spec.reader}", which the app hasn't got`]
}

function oneFetchProblems(name: string, spec: FetchSpec, kit: Kit): string[] {
  if (!NAME_PATTERN.test(name)) return [`needs ${NAME_RULE}`]
  if (typeof spec !== 'object' || spec === null) return ['is { url, every, reader }']
  const problems = [...urlProblems(spec), ...readerProblems(spec, kit)]
  if (spec.every !== undefined && !(typeof spec.every === 'number' && spec.every >= MIN_EVERY))
    problems.push(`fetches again every ${String(spec.every)} seconds: make it ${MIN_EVERY} or more, or leave it out`)
  return problems
}

export function fetchProblems(definition: Definition, kit: Kit): Problem[] {
  const fetches: unknown = definition.fetch
  if (fetches === undefined) return []
  if (typeof fetches !== 'object' || fetches === null || Array.isArray(fetches)) return [{ message: '"fetch" names each URL a widget fetches' }]
  return Object.entries(fetches as Record<string, FetchSpec>).flatMap(([name, spec]) =>
    oneFetchProblems(name, spec, kit).map((message) => ({ message: `Fetch "${name}" ${message}`, fetch: name })),
  )
}
