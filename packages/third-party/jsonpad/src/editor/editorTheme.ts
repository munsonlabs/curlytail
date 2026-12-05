import { HighlightStyle } from '@codemirror/language'
import { EditorView } from '@codemirror/view'
import { tags } from '@lezer/highlight'

// Colours from the UI's own tokens, so it's at home in light and dark.

/** The JSON's colours: its keys, strings, numbers and punctuation. */
export const jsonHighlight = HighlightStyle.define([
  { tag: tags.propertyName, color: 'var(--ui-primary, #2563eb)' },
  { tag: tags.string, color: 'var(--ui-success, #16a34a)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--ui-warning, #ca8a04)' },
  { tag: [tags.brace, tags.squareBracket, tags.separator, tags.punctuation], color: 'var(--ui-text-dimmed, #a1a1aa)' },
])

/** The editor's look around the JSON: its gutters (on the page's background, so a line scrolled sideways passes under them), selection, brackets, folds and tooltips. */
export const editorTheme = EditorView.theme({
  '&': { height: '100%', fontSize: '0.75rem', backgroundColor: 'transparent', color: 'var(--ui-text, inherit)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono, ui-monospace, monospace)', lineHeight: '1.625' },
  '.cm-content': { padding: '0.75rem 0', caretColor: 'var(--ui-text-highlighted, currentColor)' },
  '.cm-gutters': { backgroundColor: 'var(--ui-bg, #fff)', border: 'none', color: 'var(--ui-text-dimmed, #a1a1aa)' },
  '.cm-lineNumbers .cm-gutterElement': { padding: '0 0.25rem 0 0.75rem', minWidth: '2.25rem' },
  '.cm-activeLine': { backgroundColor: 'color-mix(in oklab, var(--ui-bg-elevated, #f4f4f5) 60%, transparent)' },
  '.cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection': {
    backgroundColor: 'color-mix(in oklab, var(--ui-primary, #2563eb) 25%, transparent) !important',
  },
  '.cm-matchingBracket': { backgroundColor: 'color-mix(in oklab, var(--ui-primary, #2563eb) 20%, transparent)', outline: 'none' },
  '.cm-foldPlaceholder': {
    backgroundColor: 'var(--ui-bg-elevated, #f4f4f5)',
    border: 'none',
    color: 'var(--ui-text-muted, #71717a)',
    padding: '0 0.25rem',
  },
  '.cm-tooltip': { backgroundColor: 'var(--ui-bg, #fff)', border: '1px solid var(--ui-border, #e4e4e7)', borderRadius: '0.375rem' },
  '.cm-diagnostic': { fontFamily: 'var(--font-sans, sans-serif)', fontSize: '0.75rem', borderLeftWidth: '3px' },
})
