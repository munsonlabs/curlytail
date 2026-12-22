import { addLucideIcons } from '../components/base/BaseIcon/scripts/lucideLibrary'
import { DOCS_ICONS } from './docsIcons'

let added = false

/** Adds the docs parts' own icons beside pegboard's, once, as the first part that draws one is set up. */
export function addDocsIcons(): void {
  if (added) return
  added = true
  addLucideIcons(DOCS_ICONS)
}
