<script setup>
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { json, jsonParseLinter } from '@codemirror/lang-json'
import { bracketMatching, codeFolding, foldGutter, foldKeymap, HighlightStyle, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { setDiagnostics } from '@codemirror/lint'
import { EditorState, Transaction } from '@codemirror/state'
import { EditorView, highlightActiveLine, keymap, lineNumbers, placeholder } from '@codemirror/view'
import { tags } from '@lezer/highlight'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { locateInJson } from './locateInJson'
/**
 * JSON, in CodeMirror: highlighted, folded by its brackets, its own undo, and issues underlined where they are.
 * `v-model` is the text; `issues` are `{ message, severity, id }`, each underlined at the object whose `"id"` is `id`
 * (`severity` is `error` or `warning`).
 */
const props = defineProps({
  modelValue: { type: String, default: '' },
  issues: { type: Array, default: () => [] },
  label: { type: String, default: 'JSON' },
  placeholder: { type: String, default: '' },
})
const emit = defineEmits(['update:modelValue', 'ready'])

// Colours from the UI's own tokens, so it's at home in light and dark.
const highlight = HighlightStyle.define([
  { tag: tags.propertyName, color: 'var(--ui-primary, #2563eb)' },
  { tag: tags.string, color: 'var(--ui-success, #16a34a)' },
  { tag: [tags.number, tags.bool, tags.null], color: 'var(--ui-warning, #ca8a04)' },
  { tag: [tags.brace, tags.squareBracket, tags.separator, tags.punctuation], color: 'var(--ui-text-dimmed, #a1a1aa)' },
])
const theme = EditorView.theme({
  '&': { height: '100%', fontSize: '0.75rem', backgroundColor: 'transparent', color: 'var(--ui-text, inherit)' },
  '&.cm-focused': { outline: 'none' },
  '.cm-scroller': { fontFamily: 'var(--font-mono, ui-monospace, monospace)', lineHeight: '1.625' },
  '.cm-content': { padding: '0.75rem 0', caretColor: 'var(--ui-text-highlighted, currentColor)' },
  '.cm-gutters': { backgroundColor: 'transparent', border: 'none', color: 'var(--ui-text-dimmed, #a1a1aa)' },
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

const host = ref()
let view

function diagnose() {
  if (!view) return
  const text = view.state.doc.toString()
  const fromIssues = props.issues.flatMap((issue) => {
    const at = issue.id && locateInJson(text, issue.id)
    return at ? [{ from: at.start, to: at.end, severity: issue.severity === 'warning' ? 'warning' : 'error', message: issue.message }] : []
  })
  view.dispatch(setDiagnostics(view.state, [...jsonParseLinter()(view), ...fromIssues]))
}

onMounted(() => {
  view = new EditorView({
    parent: host.value,
    state: EditorState.create({
      doc: props.modelValue,
      extensions: [
        lineNumbers(),
        codeFolding(),
        foldGutter(),
        history(),
        indentOnInput(),
        bracketMatching(),
        highlightActiveLine(),
        json(),
        syntaxHighlighting(highlight),
        keymap.of([...defaultKeymap, ...historyKeymap, ...foldKeymap, indentWithTab]),
        theme,
        placeholder(props.placeholder),
        EditorView.contentAttributes.of({ 'aria-label': props.label, spellcheck: 'false' }),
        EditorView.updateListener.of((update) => {
          if (!update.docChanged) return
          const text = update.state.doc.toString()
          if (text !== props.modelValue) emit('update:modelValue', text)
        }),
      ],
    }),
  })
  diagnose()
  emit('ready', view)
})
onUnmounted(() => view?.destroy())

// The text changed from outside (another editor, an undo of the app's): the editor follows, its cursor kept where it can be,
// and its own undo doesn't take it back.
watch(
  () => props.modelValue,
  (text) => {
    if (!view || text === view.state.doc.toString()) return
    const head = Math.min(view.state.selection.main.head, text.length)
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: text },
      selection: { anchor: head },
      annotations: Transaction.addToHistory.of(false),
    })
  },
)
watch([() => props.issues, () => props.modelValue], () => diagnose(), { flush: 'post' })

function reveal(id) {
  const at = view && id && locateInJson(view.state.doc.toString(), id)
  if (!at) return
  view.focus()
  view.dispatch({ selection: { anchor: at.start, head: at.end }, effects: EditorView.scrollIntoView(at.start, { y: 'center' }) })
}
defineExpose({ reveal })
</script>

<template>
  <div ref="host" style="min-height: 0; flex: 1; overflow: hidden" />
</template>
