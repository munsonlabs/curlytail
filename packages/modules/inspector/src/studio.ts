import { defineModule } from '@curlytail/editor/host'
import { checkFieldHints } from './model/fieldHints'
import { visualEditing } from './plugin'

// An app names its own fields for the built-in blocks in its studio entry, as `inspector.fieldHints`.
const fieldHintsOf = (app: unknown): unknown => (app as { inspector?: { fieldHints?: unknown } } | undefined)?.inspector?.fieldHints

export default defineModule({
  name: 'inspector',
  plugin: ({ appOf, library }) => visualEditing({ fieldHints: checkFieldHints(fieldHintsOf(appOf(library))) }),
})
