import { withComponentSpecs } from '../components/specs'
import { withoutTemplate } from '../definitions/template/fromTemplate'
import { extensionsOf } from '../extensions/addresses'
import { withRequires } from '../formats/features'
import { kitStamp } from '../kit/kitManifest'
import { iconSetOf } from '../theme/icons'
import { hasErrors, validateDefinition } from '../definitions/validate'
import type { Definition, Kit, LibraryIndex, LibraryOptions, Publication } from '../types'
import { hashText, hasVars, indexEntry, INDEX_FORMAT, INDEX_VERSION } from './format'

// What an index says of the library as a whole, each only when there's some of it.
function aboutTheLibrary(kit: Kit, options: LibraryOptions) {
  const publishedAt = options.publishedAt instanceof Date ? options.publishedAt.toISOString() : options.publishedAt
  const icons = iconSetOf(options.icons)
  const extensions = extensionsOf(options.extensions)
  return {
    ...(kit.id && { kit: kit.id }),
    ...(publishedAt && { publishedAt }),
    ...(hasVars(options.vars) && { vars: options.vars }),
    ...(icons && { icons }),
    ...(extensions.length && { extensions }),
  }
}

// The index goes in last, so a publisher writing the files in order never leaves one naming a file not there yet.
export function createPublication(kit: Kit, definitions: Definition[], options: LibraryOptions = {}): Publication {
  const files: Record<string, string> = {}
  // Every widget again in one file, by its own file's name, so a loader can take a small library in one request.
  const bundled: Record<string, Definition> = {}
  const widgets = definitions.map((definition) => {
    const widget = withRequires(withoutTemplate(definition), 'definition')
    const text = JSON.stringify(widget)
    const file = `widgets/${definition.id}.${hashText(text)}.json`
    files[file] = text
    bundled[file] = widget
    return indexEntry(definition, file)
  })
  // Stamped with the kit every widget passed against, so an app with that very kit needn't check them again. A widget
  // using one of the library's own components passes with it, as it draws with it.
  const checking = withComponentSpecs(kit, definitions)
  const checked = definitions.every((definition) => !hasErrors(validateDefinition(checking, definition)))
  const bundle = JSON.stringify(bundled)
  const bundleFile = `library.${hashText(bundle)}.json`
  files[bundleFile] = bundle
  const index: LibraryIndex = {
    format: INDEX_FORMAT,
    version: INDEX_VERSION,
    ...aboutTheLibrary(kit, options),
    ...(checked && { checked: kitStamp(kit) }),
    bundle: { file: bundleFile, bytes: new TextEncoder().encode(bundle).byteLength },
    widgets,
  }
  files['index.json'] = JSON.stringify(index)
  return { index, files }
}
