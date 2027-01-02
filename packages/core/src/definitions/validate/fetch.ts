import type { Definition, FetchSpec, Kit, Problem } from '../../types'
import { MIN_REFRESH_SECONDS, isFetchable } from '../fetch'
import { isRecord } from '../isRecord'
import { NAME_PATTERN, NAME_RULE } from '../names'

const DATA_PATH = /^[\w-]+(\.[\w-]+)*$/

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
  if (typeof spec !== 'object' || spec === null) return ['is { url, refreshSeconds, reader }']
  const problems = [...urlProblems(spec), ...readerProblems(spec, kit)]
  if (spec.refreshSeconds !== undefined && !(typeof spec.refreshSeconds === 'number' && spec.refreshSeconds >= MIN_REFRESH_SECONDS))
    problems.push(`fetches again every ${String(spec.refreshSeconds)} seconds: make it ${MIN_REFRESH_SECONDS} or more, or leave it out`)
  return problems
}

export function fetchProblems(definition: Definition, kit: Kit): Problem[] {
  const fetches: unknown = definition.fetch
  if (fetches === undefined) return []
  if (!isRecord(fetches)) return [{ message: '"fetch" names each URL a widget fetches' }]
  return Object.entries(fetches as Record<string, FetchSpec>).flatMap(([name, spec]) =>
    oneFetchProblems(name, spec, kit).map((message) => ({ message: `Fetch "${name}" ${message}`, fetch: name })),
  )
}
