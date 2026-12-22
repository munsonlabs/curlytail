import { defineModule } from '@curlytail/editor/host'
import { visualEditing } from './plugin'
import type { FieldHints } from './types/index'

// The plugin too, for an app's page holding the editor alone (`@curlytail/studio/modules/inspector`).
export { visualEditing }

// An app names its own fields for the built-in blocks in its studio entry, as `inspector.fieldHints`: `visualEditing`
// checks them.
const fieldHintsOf = (app: unknown) => (app as { inspector?: { fieldHints?: FieldHints } } | undefined)?.inspector?.fieldHints

export default defineModule({
  name: 'inspector',
  plugin: ({ appOf, library }) => visualEditing({ fieldHints: fieldHintsOf(appOf(library)) }),
})
