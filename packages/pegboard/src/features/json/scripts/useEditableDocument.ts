import { nextTick, ref, watch } from 'vue'
import type { ApplyOptions, EditableDocument, HistoryStep, JsonDocument, UseEditableDocumentOptions } from '../../../types/json'
import { documentHistory } from './documentHistory'

/**
 * One JSON document being edited two ways, with undo across both: by the editor's own controls
 * (`apply(next)`), and by typing its JSON (`edit(text)`, which applies whenever the text parses and
 * passes `check`), as a `JsonEditor` beside the controls does: a studio editing the open widget, say, or a layout
 * editor a layout.
 *
 * `text` follows the document, except while it's being typed, so the cursor stays where it is.
 */
export function useEditableDocument<Document = JsonDocument, Aside = unknown>({
  current,
  write,
  check = () => undefined,
  putAside = () => {},
}: UseEditableDocumentOptions<Document, Aside>): EditableDocument<Document, Aside> {
  const history = documentHistory<Document, Aside>()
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
  function apply(next: Document, { record = true, aside }: ApplyOptions<Aside> = {}) {
    if (record && current()) history.record(current(), { aside })
    write(next)
  }
  function back(step: HistoryStep<Document, Aside> | undefined, side: 'before' | 'after') {
    if (!step) return
    if (step.aside) putAside(step.aside[side])
    write(step.document)
  }
  const undo = () => back(history.undo(current()), 'before')
  const redo = () => back(history.redo(current()), 'after')

  /** The JSON as typed: taken when it parses and passes `check`; a burst of typing is one undo step. */
  function edit(typed: string) {
    text.value = typed
    const parsed = parse(typed)
    if (!parsed.ok) {
      parseError.value = parsed.error
      return
    }
    // Taken as a document once it parses: `check` is where an app makes sure it's one of its own.
    const next = parsed.value as Document
    const problem = check(next)
    if (problem) {
      parseError.value = problem
      return
    }
    parseError.value = ''
    typing = true
    history.record(current(), { burst: true })
    write(next)
    void nextTick(() => (typing = false))
  }

  return { history, text, parseError, apply, undo, redo, edit }
}

type Parsed = { ok: true; value: unknown } | { ok: false; error: string }

function parse(typed: string): Parsed {
  try {
    return { ok: true, value: JSON.parse(typed) }
  } catch (error) {
    return { ok: false, error: (error as SyntaxError).message }
  }
}
