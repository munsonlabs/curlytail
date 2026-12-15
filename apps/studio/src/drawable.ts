import type { Definition, Kit } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'

/** Each widget as it is, or, while it has errors, as it was last drawn. */
export const drawableWidgets = (kit: Kit, widgets: readonly Definition[], drawn: readonly Definition[]): Definition[] =>
  widgets.map((widget, at) => (hasErrors(validateDefinition(kit, widget)) ? (drawn[at] ?? widget) : widget))
