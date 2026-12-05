/** An icon's name as sigil's registry asks for it: its library, if it says one, and its name in that library. */
export interface IconQuery {
  library?: string
  icon: string
}

/**
 * A name written as a class (`i-lucide-undo-2`) or with a colon (`lucide:undo-2`), as the library it's in and
 * its name there; a name with neither is the default library's. Where a class's library ends is found by what's
 * registered, so `i-simple-icons-github` is found once `simple-icons` is; until then it splits at the first hyphen.
 */
export function iconName(name: string, libraries: readonly string[]): IconQuery {
  const colon = name.indexOf(':')
  if (colon > 0) return { library: name.slice(0, colon), icon: name.slice(colon + 1) }
  if (!name.startsWith('i-')) return { icon: name }
  const parts = name.slice(2).split('-')
  for (let end = 1; end < parts.length; end++) {
    const library = parts.slice(0, end).join('-')
    if (libraries.includes(library)) return { library, icon: parts.slice(end).join('-') }
  }
  return { library: parts[0], icon: parts.slice(1).join('-') }
}
