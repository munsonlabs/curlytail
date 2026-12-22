import type { EditorView } from '@codemirror/view'
import type { ComputedRef, Ref } from 'vue'

/** A JSON document: what `JSON.parse` gives back. Each one's own shape is the app's to know. */
export type JsonDocument = unknown

/** How bad an issue is: an `error` is underlined red, a `warning` yellow. */
export type JsonIssueSeverity = 'error' | 'warning'

/** Something wrong with an object in the JSON, underlined at the object whose `"id"` is `id`. */
export interface JsonIssue {
  id?: string
  message: string
  /** An `error` unless it's `warning`. */
  severity?: JsonIssueSeverity
}

export interface JsonEditorProps {
  /** The text (`v-model`). */
  modelValue?: string
  issues?: JsonIssue[]
  /** Its accessible name. */
  label?: string
  /** What shows while it's empty. */
  placeholder?: string
  /** A line too long for the box wraps under itself, rather than scrolling sideways. */
  wrap?: boolean
}

export interface JsonEditorEmits {
  'update:modelValue': [text: string]
  /** The CodeMirror view, once it's made. */
  ready: [view: EditorView]
}

/** What a `JsonEditor`'s template ref exposes. */
export interface JsonEditorExposed {
  /** Selects an object's `"id": …` and scrolls to it. */
  reveal: (id: string) => void
}

/** Where an object's `"id": …` is in the text: its start, end and line (from 0). */
export interface JsonLocation {
  start: number
  end: number
  line: number
}

/** Undo over whole documents: `useEditableDocument`'s, across its controls and typing. */
export interface DocumentHistory<Document = JsonDocument> {
  /** `burst` for part of one (typing), recorded at most once per `settle`. */
  record: (before: Document, options?: { burst?: boolean }) => void
  /** The document before `current`, or `undefined` when there's nothing to undo. */
  undo: (current: Document) => Document | undefined
  /** The document after `current`, or `undefined` when there's nothing to redo. */
  redo: (current: Document) => Document | undefined
  clear: () => void
  canUndo: ComputedRef<boolean>
  canRedo: ComputedRef<boolean>
}

export interface UseEditableDocumentOptions<Document = JsonDocument> {
  /** The document as it is now. */
  current: () => Document
  /** Puts a new document in its place (an emit, say). Edits never change one in place. */
  write: (next: Document) => void
  /** Why a parsed document can't be taken (`'Another widget is "x"'`), or nothing. */
  check?: (next: Document) => string | undefined
}

export interface ApplyOptions {
  /** `false` for a change that isn't its own undo step (a drag's later moves). */
  record?: boolean
}

export interface EditableDocument<Document = JsonDocument> {
  history: DocumentHistory<Document>
  /** The document as JSON, as typed while it's being typed. */
  text: Ref<string>
  /** Why the typed text wasn't taken, or `''`. */
  parseError: Ref<string>
  apply: (next: Document, options?: ApplyOptions) => void
  undo: () => void
  redo: () => void
  edit: (text: string) => void
}
