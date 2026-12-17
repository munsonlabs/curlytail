import { readDefinition } from '../definitions/read.js'
import { withRequires } from '../formats/features.js'
import { hasErrors, validateDefinition } from '../definitions/validate.js'
import { hashText, hasVars, INDEX_FORMAT, INDEX_VERSION, LibraryError } from './format.js'

const LIBRARY_FORMAT = 'blocks-library'
export const LIBRARY_VERSION = 1

/**
 * Every widget for one kit, in order: the first that matches some data draws it. `options.publishedAt` says when,
 * `options.vars` its own look (token values over the kit's themes).
 */
export function createLibrary(kit, definitions, options = {}) {
  const publishedAt = options.publishedAt instanceof Date ? options.publishedAt.toISOString() : options.publishedAt
  return {
    format: LIBRARY_FORMAT,
    version: LIBRARY_VERSION,
    ...(kit.id ? { kit: kit.id } : {}),
    ...(publishedAt ? { publishedAt } : {}),
    ...(hasVars(options.vars) ? { vars: options.vars } : {}),
    widgets: definitions,
  }
}

/**
 * The files to publish for loading a widget at a time, by name: each widget's own, `widgets/<id>.<hash>.json` (its
 * name changes when it does, so it can be cached for ever), and `index.json`, naming each widget's file beside its id
 * and `match`, so an app picks one without loading any. Write the index last, so an app never reads one pointing at
 * files not there yet.
 */
export function createPublication(kit, definitions, options = {}) {
  const { format: _format, version: _version, widgets: _widgets, ...about } = createLibrary(kit, definitions, options)
  const files = {}
  const widgets = definitions.map((definition) => {
    const text = JSON.stringify(withRequires(definition, 'definition'))
    const file = `widgets/${definition.id}.${hashText(text)}.json`
    files[file] = text
    return { id: definition.id, ...(definition.name && { name: definition.name }), ...(definition.match && { match: definition.match }), file }
  })
  const index = { format: INDEX_FORMAT, version: INDEX_VERSION, ...about, widgets }
  files['index.json'] = JSON.stringify(index)
  return { index, files }
}

const isDefinition = (entry) => !!entry && typeof entry === 'object' && typeof entry.root === 'object' && entry.root !== null

/**
 * Reads a library (as JSON, its text, or a list of definitions), keeping the widgets that draw with this kit and
 * skipping the rest, each with its issues: `{ widgets, skipped, vars, publishedAt? }`. Throws a `LibraryError` only for
 * what isn't a library at all.
 */
export function loadLibrary(kit, input) {
  const library = libraryFrom(input)
  const widgets = []
  const skipped = []
  const seen = new Set()
  // As this Curlytail and kit read each: one published before a format step or a rename is brought up.
  const read = library.widgets.map((entry) => (isDefinition(entry) ? readDefinition(kit, entry).definition : entry))
  read.forEach((entry, index) => {
    const issues = entryIssues(kit, entry, seen)
    if (hasErrors(issues)) skipped.push({ id: typeof entry?.id === 'string' ? entry.id : `#${index + 1}`, issues: issues.filter((i) => i.severity !== 'warning') })
    else widgets.push(entry)
  })
  return {
    widgets,
    skipped,
    vars: hasVars(library.vars) ? library.vars : {},
    ...(library.publishedAt ? { publishedAt: library.publishedAt } : {}),
  }
}

/** Why an entry can't load: it isn't a definition, another before it has its id, or it doesn't validate. */
function entryIssues(kit, entry, seen) {
  if (!isDefinition(entry)) return [{ message: 'Not a widget definition: it needs a root' }]
  if (seen.has(entry.id)) return [{ message: `Another widget is "${entry.id}" already: ids are unique in a library` }]
  seen.add(entry.id)
  return validateDefinition(kit, entry)
}

/** A library from what `loadLibrary` is given; a `LibraryError` for what isn't one. */
function libraryFrom(input) {
  let data = input
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data)
    } catch {
      throw new LibraryError('Not JSON')
    }
  }
  const library = Array.isArray(data) ? { widgets: data } : data
  if (!library || typeof library !== 'object' || !Array.isArray(library.widgets))
    throw new LibraryError('Not a widget library: expected { format: "blocks-library", widgets: [...] }')
  if ('format' in library && library.format !== LIBRARY_FORMAT) throw new LibraryError(`Unknown format "${String(library.format)}"`)
  if ('version' in library && Number(library.version) > LIBRARY_VERSION)
    throw new LibraryError(`Library version ${String(library.version)} is newer than this version of Curlytail understands (${LIBRARY_VERSION})`)
  return library
}
