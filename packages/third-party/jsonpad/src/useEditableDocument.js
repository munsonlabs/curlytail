import { nextTick, ref, watch } from 'vue'
import { useHistory } from './useHistory'

/**
 * One JSON document being edited two ways, with undo across both: by the editor's own controls
 * (`apply(next)`), and by typing its JSON (`edit(text)`, which applies whenever the text parses and
 * passes `check`), as a `JsonEditor` beside the controls does: a studio editing the open widget, say, or a layout
 * editor a layout.
 *
 * - `current()`: the document as it is now.
 * - `write(next)`: puts a new one in its place (an emit, say). Edits never change one in place.
 * - `check(next)`: why a parsed document can't be taken (`'Another widget is "x"'`), or nothing.
 *
 * `text` follows the document, except while it's being typed, so the cursor stays where it is.
 */
export function useEditableDocument({ current, write, check = (_next) => undefined }) {
  const history = useHistory()
  const text = ref('')
  const parseError = ref('')
  let typing = false

  watch(
    current,
    (value) => {
      if (typing) return
      text.value = value ? JSON.stringify(value, null, 2) : ''
      parseError.value = ''
    },
    { immediate: true },
  )

  /** A change from the editor's controls: one undo step, unless `record: false` (a drag's later moves). */
  function apply(next, { record = true } = {}) {
    if (record && current()) history.record(current())
    write(next)
  }
  function undo() {
    const previous = history.undo(current())
    if (previous) apply(previous, { record: false })
  }
  function redo() {
    const following = history.redo(current())
    if (following) apply(following, { record: false })
  }

  /** The JSON as typed: taken when it parses and passes `check`; a burst of typing is one undo step. */
  function edit(value) {
    text.value = value
    let next
    try {
      next = JSON.parse(value)
    } catch (error) {
      return void (parseError.value = error.message)
    }
    const problem = check(next)
    if (problem) return void (parseError.value = problem)
    parseError.value = ''
    typing = true
    history.record(current(), { burst: true })
    write(next)
    void nextTick(() => (typing = false))
  }

  return { history, text, parseError, apply, undo, redo, edit }
}
