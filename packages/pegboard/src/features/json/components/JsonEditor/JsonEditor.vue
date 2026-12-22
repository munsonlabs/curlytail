<script setup lang="ts">
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands'
import { json, jsonParseLinter } from '@codemirror/lang-json'
import { bracketMatching, codeFolding, foldGutter, foldKeymap, indentOnInput, syntaxHighlighting } from '@codemirror/language'
import { setDiagnostics } from '@codemirror/lint'
import type { Diagnostic } from '@codemirror/lint'
import { Compartment, EditorState, Transaction } from '@codemirror/state'
import { EditorView, highlightActiveLine, keymap, lineNumbers, placeholder } from '@codemirror/view'
import { onMounted, onUnmounted, ref, watch } from 'vue'
import type { JsonEditorEmits, JsonEditorExposed, JsonEditorProps } from '../../../../types/json'
import { editorTheme, jsonHighlight } from './scripts/editorTheme'
import { locateInJson } from './scripts/locateInJson'

/**
 * JSON, in CodeMirror: highlighted, folded by its brackets, its own undo, and issues underlined where they are.
 * `v-model` is the text; each of `issues` is underlined at the object whose `"id"` is its `id`; `wrap` wraps a long line.
 */
const props = withDefaults(defineProps<JsonEditorProps>(), {
  modelValue: '',
  issues: () => [],
  label: 'JSON',
  placeholder: '',
  wrap: false,
})
const emit = defineEmits<JsonEditorEmits>()

const host = ref<HTMLElement>()
let view: EditorView | undefined
const wrapping = new Compartment()
const wrapLines = (wrap: boolean) => (wrap ? EditorView.lineWrapping : [])

/** The app's issues, each at its object's `"id": …` in the text; one whose object isn't there is left out. */
function issueDiagnostics(text: string): Diagnostic[] {
  return props.issues.flatMap((issue) => {
    const at = issue.id ? locateInJson(text, issue.id) : undefined
    if (!at) return []
    const severity = issue.severity === 'warning' ? 'warning' : 'error'
    return [{ from: at.start, to: at.end, severity, message: issue.message }]
  })
}

function diagnose() {
  if (!view) return
  const text = view.state.doc.toString()
  view.dispatch(setDiagnostics(view.state, [...jsonParseLinter()(view), ...issueDiagnostics(text)]))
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
        syntaxHighlighting(jsonHighlight),
        keymap.of([...defaultKeymap, ...historyKeymap, ...foldKeymap, indentWithTab]),
        editorTheme,
        wrapping.of(wrapLines(props.wrap)),
        placeholder(props.placeholder),
        // Its tab stop, which contenteditable gives it anyway, written out so axe counts the scroller as holding one.
        EditorView.contentAttributes.of({ 'aria-label': props.label, spellcheck: 'false', tabindex: '0' }),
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
watch(
  () => props.wrap,
  (wrap) => view?.dispatch({ effects: wrapping.reconfigure(wrapLines(wrap)) }),
)
watch([() => props.issues, () => props.modelValue], () => diagnose(), { flush: 'post' })

function reveal(id: string) {
  if (!view || !id) return
  const at = locateInJson(view.state.doc.toString(), id)
  if (!at) return
  view.focus()
  view.dispatch({ selection: { anchor: at.start, head: at.end }, effects: EditorView.scrollIntoView(at.start, { y: 'center' }) })
}
defineExpose<JsonEditorExposed>({ reveal })
</script>

<template>
  <div ref="host" style="min-height: 0; flex: 1; overflow: hidden" />
</template>
