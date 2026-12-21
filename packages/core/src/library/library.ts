import { withComponentSpecs } from '../components/specs'
import { withoutTemplate } from '../definitions/fromTemplate'
import { isRecord } from '../definitions/isRecord'
import { readDefinition } from '../definitions/read'
import { extensionsOf } from '../extensions/addresses'
import { withRequires } from '../formats/features'
import { kitStamp } from '../kit/kitManifest'
import { iconSetOf } from '../theme/icons'
import { errorsOnly, hasErrors, validateDefinition } from '../definitions/validate'
import type { Definition, Kit, Library, LibraryIndex, LibraryOptions, LoadedLibrary, Problem, Publication, SkippedWidget } from '../types'
import { hashText, hasVars, INDEX_FORMAT, INDEX_VERSION, LibraryError } from './format'

const LIBRARY_FORMAT = 'blocks-library'
const LIBRARY_VERSION = 1

export function createLibrary(kit: Kit, definitions: Definition[], options: LibraryOptions = {}): Library {
  const publishedAt = options.publishedAt instanceof Date ? options.publishedAt.toISOString() : options.publishedAt
  return {
    format: LIBRARY_FORMAT,
    version: LIBRARY_VERSION,
    ...(kit.id ? { kit: kit.id } : {}),
    ...(publishedAt ? { publishedAt } : {}),
    ...(hasVars(options.vars) && { vars: options.vars }),
    ...(iconSetOf(options.icons) && { icons: iconSetOf(options.icons) }),
    ...(extensionsOf(options.extensions).length && { extensions: extensionsOf(options.extensions) }),
    // What a copy knows of the template it came from is the studio's, never a reader's.
    widgets: definitions.map(withoutTemplate),
  }
}

// The index goes in last, so a publisher writing the files in order never leaves one naming a file not there yet.
export function createPublication(kit: Kit, definitions: Definition[], options: LibraryOptions = {}): Publication {
  const { format: _format, version: _version, widgets: _widgets, ...about } = createLibrary(kit, definitions, options)
  const files: Record<string, string> = {}
  const widgets = definitions.map((definition) => {
    const text = JSON.stringify(withRequires(withoutTemplate(definition), 'definition'))
    const file = `widgets/${definition.id}.${hashText(text)}.json`
    files[file] = text
    return {
      id: definition.id,
      ...(definition.name ? { name: definition.name } : {}),
      ...(definition.match ? { match: definition.match } : {}),
      file,
    }
  })
  // Stamped with the kit every widget passed against, so an app with that very kit needn't check them again. A widget
  // using one of the library's own components passes with it, as it draws with it.
  const checking = withComponentSpecs(kit, definitions)
  const checked = definitions.every((definition) => !hasErrors(validateDefinition(checking, definition)))
  const index: LibraryIndex = { format: INDEX_FORMAT, version: INDEX_VERSION, ...about, ...(checked && { checked: kitStamp(kit) }), widgets }
  files['index.json'] = JSON.stringify(index)
  return { index, files }
}

type Json = Record<string, unknown>

const isDefinition = (entry: unknown): entry is Definition => isRecord(entry) && isRecord(entry.root)

function libraryFrom(input: unknown): Json & { widgets: unknown[] } {
  let read = input
  if (typeof read === 'string') {
    try {
      read = JSON.parse(read)
    } catch {
      throw new LibraryError('Not JSON')
    }
  }
  const library = Array.isArray(read) ? { widgets: read } : read
  if (!isRecord(library) || !Array.isArray(library.widgets))
    throw new LibraryError('Not a widget library: expected { format: "blocks-library", widgets: [...] }')
  if ('format' in library && library.format !== LIBRARY_FORMAT) throw new LibraryError(`Unknown format "${String(library.format)}"`)
  if ('version' in library && Number(library.version) > LIBRARY_VERSION)
    throw new LibraryError(`Library version ${String(library.version)} is newer than this version of Curlytail understands (${LIBRARY_VERSION})`)
  return library as Json & { widgets: unknown[] }
}

function skippedWidget(entry: unknown, place: number, issues: Problem[]): SkippedWidget {
  const { id, name } = isRecord(entry) ? entry : {}
  return { id: typeof id === 'string' ? id : `#${place + 1}`, ...(typeof name === 'string' && { name }), issues }
}

function entryIssues(kit: Kit, entry: unknown, seen: Set<string>): Problem[] {
  if (!isDefinition(entry)) return [{ message: 'Not a widget definition: it needs a root' }]
  if (seen.has(entry.id)) return [{ message: `Another widget is "${entry.id}" already: ids are unique in a library` }]
  seen.add(entry.id)
  return validateDefinition(kit, entry)
}

// Only what isn't a library at all throws: a widget this kit can't draw is skipped, so the rest still draw.
export function loadLibrary(kit: Kit, input: unknown): LoadedLibrary {
  const library = libraryFrom(input)
  const widgets: Definition[] = []
  const skipped: SkippedWidget[] = []
  const seen = new Set<string>()
  library.widgets.forEach((entry, place) => {
    const read = isDefinition(entry) ? readDefinition(kit, entry).definition : entry
    const issues = entryIssues(kit, read, seen)
    if (hasErrors(issues)) skipped.push(skippedWidget(read, place, errorsOnly(issues)))
    else widgets.push(read as Definition)
  })
  return {
    widgets,
    skipped,
    vars: hasVars(library.vars) ? library.vars : {},
    ...(typeof library.publishedAt === 'string' && { publishedAt: library.publishedAt }),
  }
}
