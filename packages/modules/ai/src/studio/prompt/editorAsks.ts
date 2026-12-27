import { computed, onScopeDispose, reactive, shallowRef, watch, type ShallowRef } from 'vue'
import { withComponents } from '@curlytail/core/editing'
import type { Editor } from '@curlytail/editor'
import type { LibraryWorkspace } from '@curlytail/editor/host'
import type { FontUpload } from '@curlytail/sdk/client'
import { useSiteLook } from '../match-site/useSiteLook'
import type { AiService } from '../service'
import { createRunLog, waitingRun } from './runLog'
import { useNewWidgets } from './useNewWidgets'
import { useWidgetChange } from './useWidgetChange'

interface EditorAsksOptions {
  library: string
  workspace?: LibraryWorkspace
  keepFonts: (fonts: FontUpload[]) => Promise<void>
}

// Everything asked in one editor, in one thread: a change to the open widget, new widgets, and a website's look.
export function createEditorAsks(editor: Editor, ai: AiService, { library, workspace, keepFonts }: EditorAsksOptions) {
  const log = createRunLog()
  // Its own edits while an answer waits (flipping a change to before and after) get past its guard.
  let own = false
  function asOwn(edit: () => void) {
    own = true
    try {
      edit()
    } finally {
      own = false
    }
  }
  const widgetChange = reactive(
    useWidgetChange({
      kit: () => withComponents(editor.kit, editor.widgets),
      definition: computed(() => editor.selected),
      variant: computed(() => editor.pinned ?? 'base'),
      apply: (next, options) => asOwn(() => editor.apply(next, options)),
      call: () => ai.call('changeWidget'),
      log,
      guide: () => ai.guide,
    }),
  )
  const newWidgets = reactive(
    useNewWidgets({
      kit: () => editor.kit,
      samples: () => editor.samples,
      sampleKey: workspace?.sampleKey ?? ((sample) => (sample as { id?: unknown } | undefined)?.id),
      setSamples: (list) => editor.setSamples(list),
      widgets: computed(() => editor.widgets),
      setWidgets: (list) => editor.setWidgets(list),
      look: { vars: () => editor.vars, setVars: (vars) => editor.setVars(vars) },
      samplesUrls: () => workspace?.feeds?.value.map((feed) => feed.url) ?? [],
      kitSamples: () => workspace?.kitSamples ?? [],
      reference: () => editor.selected,
      call: () => ai.call('generateWidgets'),
      log,
      guide: () => ai.guide,
    }),
  )
  watch(
    () => newWidgets.review,
    (waiting) => waiting?.widgets[0] && editor.select(waiting.widgets[0]),
  )
  // Marked in the widget list while they wait (the plugin's `widgetMarks`).
  watch(
    () => newWidgets.review?.widgets,
    (ids) => (ai.waitingWidgets[library] = ids ?? []),
  )
  onScopeDispose(() => delete ai.waitingWidgets[library])
  const siteLook = reactive(useSiteLook({ editor, call: () => ai.call('extractTheme'), keepFonts, log }))

  // While an answer waits, the editor's edits wait for Keep or Discard, the prompt opening to say so. Other widgets can
  // be opened to look at new widgets or a library's look in, but not away from a change to the one open.
  const waiting = computed(() => (widgetChange.review || newWidgets.review || siteLook.review ? waitingRun(log.entries) : undefined))
  const staysOpen = () => !!widgetChange.review || siteLook.review?.scope === 'widget'
  onScopeDispose(
    editor.guardEdits((edit) => {
      if (own || !waiting.value || (edit === 'open' && !staysOpen())) return true
      waiting.value.nudge = 'Keep or discard it first: your edits wait till you do.'
      if (!ai.bar.open) ai.ask()
      return false
    }),
  )
  return { log, widgetChange, newWidgets, siteLook, waiting }
}

export type EditorAsks = ReturnType<typeof createEditorAsks>

const shared = new WeakMap<Editor, ShallowRef<EditorAsks | undefined>>()

// An editor's asks, for its parts that aren't the prompt (Match a website, in the Theme tab): the prompt makes them.
export function editorAsksOf(editor: Editor): ShallowRef<EditorAsks | undefined> {
  if (!shared.has(editor)) shared.set(editor, shallowRef())
  return shared.get(editor)!
}

// Made by the prompt, which is there as long as its editor: a part that comes and goes, as a tab does, finds them.
export function useEditorAsks(editor: Editor, ai: AiService, options: EditorAsksOptions) {
  const asks = createEditorAsks(editor, ai, options)
  const found = editorAsksOf(editor)
  found.value = asks
  onScopeDispose(() => (found.value = undefined))
  return asks
}
