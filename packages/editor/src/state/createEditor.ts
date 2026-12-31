import { computed, inject, provide, reactive, ref, shallowRef, toRaw, watch } from 'vue'
import type { InjectionKey } from 'vue'
import type { Definition } from '@curlytail/core'
import { clone, findNode } from '@curlytail/core/editing'
import { remPx, useNotify, useStored } from '@curlytail/pegboard'
import { useDocks } from '@curlytail/pegboard/docks'
import { useEditableDocument } from '@curlytail/pegboard/json'
import { usePreview } from '../canvas/usePreview'
import { useTried } from '../fetch/useTried'
import { useReader } from '../canvas/useReader'
import type { JsonEditorExposed } from '@curlytail/pegboard/json'
import { widgetProblem } from '../json/widgetProblem'
import type { EditorMode } from '../shell/editorModes'
import type { ApplyOptions, Edit, EditKind, Pointer, Editor, EditorPanel, EditorProps, EditorSetup, EditorState, VariantChoice } from '../types'
import { usePlugins } from '../plugins/usePlugins'
import { useIssues } from './useIssues'
import { useLook } from './useLook'
import { useModel } from './useModel'
import { useWidgetList } from './useWidgetList'

const EDITOR: InjectionKey<EditorState> = Symbol('curlytail-editor')

// Below this many px between the sides, the panels float over the canvas rather than squeeze it.
const CANVAS_MIN = 520

const sameWidget = (one: Definition | undefined, other: Definition | undefined) => JSON.stringify(one) === JSON.stringify(other)

export function createEditor(props: EditorProps, { emit = () => {}, panels = [] }: EditorSetup = {}): EditorState {
  const widgets = shallowRef<readonly Definition[]>(props.widgets ?? [])
  const asked = props.selectedId
  const selectedId = ref(widgets.value.some((widget) => widget.id === asked) ? asked : widgets.value[0]?.id)
  // One asked for that it hasn't got (renamed or deleted since it was linked to) opens the first, and says so.
  if (selectedId.value !== asked) emit('update:selectedId', selectedId.value)
  const selected = computed(() => widgets.value.find((widget) => widget.id === selectedId.value))
  // A node it opens on (a link to where something needs doing), picked if the open widget has it.
  const node = ref(props.selectedNode && selected.value && findNode(selected.value.root, props.selectedNode) ? props.selectedNode : undefined)
  const hovered = ref<string>()
  const pointer = ref<Pointer>('select')
  const mode = props.mode ? ref<EditorMode>(props.mode) : useStored<EditorMode>('curlytail-editor:mode', 'full')
  const simple = computed(() => mode.value === 'simple')
  const canvas = shallowRef<HTMLElement>()
  const variant = ref<VariantChoice>('auto')
  const following = computed(() => variant.value === 'follow')
  const pinnedVariant = () =>
    variant.value === 'auto' || variant.value === 'base' || following.value
      ? undefined
      : selected.value?.variants?.find((each) => each.id === variant.value)
  const [samples, setSamples] = useModel(
    () => props.samples ?? [],
    (list) => emit('update:samples', list),
  )
  const preview = usePreview({ selected, samples, variant, pinnedVariant })
  const drawnIds = computed(() => {
    const frame = preview.frames.value.find((each) => each.focused)
    const drawn = frame && (frame.variant ?? preview.drawnWith.value[frame.key])
    return (drawn ?? '').split(' ').filter((id) => id && id !== 'base')
  })
  // Following, edits go to the variant the focused frame draws (the first, when groups combine), so a width past its rules moves them on.
  const pinned = computed(() => (following.value ? drawnIds.value[0] : pinnedVariant()?.id))
  // A variant is Full's: going Simple edits the base again.
  watch(simple, (on) => on && (variant.value = 'auto'))
  const look = useLook({
    kit: () => props.kit,
    vars: () => props.vars,
    icons: () => props.icons,
    tell: { vars: (vars) => emit('update:vars', vars), icons: (icons) => emit('update:icons', icons) },
  })
  // The kit's themes to draw with, those a light one switches to in the dark left out: the scheme picks those itself.
  const theme = ref<string>()
  const themes = computed(() => {
    const partners = new Set(look.lookKit.value.themes.map((each) => each.dark).filter(Boolean))
    return look.lookKit.value.themes
      .filter((each) => !partners.has(each.id) && each.scheme !== 'dark')
      .map((each) => ({ label: each.label ?? each.id, value: each.id }))
  })
  const reader = useReader(
    () => look.lookKit.value,
    () => props.context,
  )
  const compact = ref(0)
  const bottomCompact = ref(0)
  const jsonBox = shallowRef<JsonEditorExposed>()

  function setWidgets(list: readonly Definition[]) {
    widgets.value = list
    emit('update:widgets', list)
  }

  const replaced = (list: readonly Definition[], others: readonly Definition[]) =>
    list.map((widget) => others.find((other) => other.id === widget.id) ?? widget)
  const editable = useEditableDocument<Definition | undefined, readonly Definition[]>({
    current: () => selected.value,
    write(next) {
      if (!next) return
      setWidgets(widgets.value.map((widget) => (widget.id === selectedId.value ? next : widget)))
      if (next.id === selectedId.value) return
      selectedId.value = next.id
      emit('update:selectedId', next.id)
    },
    check: (typed) => widgetProblem(typed, widgets.value, selectedId.value, props.kept),
    // Only drawn: the open widget's write, which follows, tells the app of them all at once.
    putAside: (others) => (widgets.value = replaced(widgets.value, others)),
  })

  function select(id: string | undefined) {
    selectedId.value = id
    emit('update:selectedId', id)
    node.value = undefined
    hovered.value = undefined
    variant.value = 'auto'
    editable.history.clear()
  }

  // The app's own change (loaded, or saved elsewhere) is taken as it is: no undo step, and the open widget stays open.
  watch(
    () => props.widgets,
    (list = []) => {
      if (toRaw(list) === toRaw(widgets.value)) return
      const before = selected.value
      widgets.value = list
      if (!selected.value) select(list[0]?.id)
      else if (!sameWidget(before, selected.value)) editable.history.clear()
    },
  )

  // A drag's moves after its first are `{ record: false }`, so the drag is one undo step. `{ tell: false }` only draws
  // it: the app isn't told, so nothing's saved, as a plugin shows a change it hasn't kept.
  function apply(edit: Edit, { record, tell = true, alongside = [] }: ApplyOptions = {}) {
    const current = selected.value
    if (!current) throw new Error('[curlytail] There’s no widget open to edit: select one first.')
    if (alongside.some((other) => other.id === current.id))
      throw new Error('[curlytail] The open widget is the change itself: `alongside` is only for the others it rewrites.')
    const next = typeof edit === 'function' ? edited(current, edit) : edit
    if (!tell) widgets.value = replaced(widgets.value, [next, ...alongside])
    else if (!alongside.length) editable.apply(next, { record })
    else {
      const before = alongside.flatMap((other) => widgets.value.find((widget) => widget.id === other.id) ?? [])
      widgets.value = replaced(widgets.value, alongside)
      editable.apply(next, { record, aside: { before, after: alongside } })
    }
  }

  const plugins = usePlugins(
    () => props.plugins ?? [],
    () => editor,
  )
  const shownPanels = (): EditorPanel[] => {
    const all = [...plugins.fromPlugins('panels'), ...panels]
    const replaced = new Set(all.map((panel) => panel.replaces))
    return all.filter((panel) => !replaced.has(panel.id) && !(simple.value && panel.full))
  }
  const docks = useDocks({ panels: shownPanels, storageKey: 'curlytail-editor', canvasMin: CANVAS_MIN })
  // A panel floating beside what's picked takes room at the end too, unless one's docked there, which it floats over.
  const coveredSides = computed(() => {
    const px = (taken: string) => (parseFloat(taken) ? (parseFloat(taken) + 0.75) * remPx() : 0)
    const { start, end } = docks.inset.value
    const floating = docks.openOn('end') || docks.sheet.value ? undefined : docks.floatingOpen.value[0]
    return { start: px(start), end: px(end) + (floating ? px(docks.panelWidth(floating)) + 12 : 0) }
  })

  function jsonOpened(): Promise<JsonEditorExposed> {
    return new Promise((resolve) => {
      if (jsonBox.value) return resolve(jsonBox.value)
      const stop = watch(jsonBox, (box) => {
        if (!box) return
        stop()
        resolve(box)
      })
    })
  }

  // The JSON's editor loads with its panel the first time it opens, so it's waited for. It's Full's, so Simple shows nothing.
  async function showInJson(id: string) {
    if (simple.value) return
    docks.showPanel('json')
    ;(await jsonOpened()).reveal(id)
  }

  const { issues, shadowed } = useIssues(
    () => look.lookKit.value,
    widgets,
    selected,
    () => props.kept ?? {},
  )

  // A plugin's guards are asked before each edit made through the editor, never before the app's own changes.
  const guards = new Set<(edit: EditKind) => boolean>()
  function guardEdits(guard: (edit: EditKind) => boolean) {
    guards.add(guard)
    return () => void guards.delete(guard)
  }
  const guarded =
    <Args extends unknown[]>(kind: EditKind, run: (...args: Args) => void) =>
    (...args: Args) => {
      if ([...guards].every((guard) => guard(kind))) run(...args)
    }
  const list = useWidgetList({ widgets, selectedId, setWidgets, select })
  const edits = {
    setVars: guarded('change', look.setVars),
    setIcons: guarded('change', look.setIcons),
    select: guarded('open', select),
    apply: guarded('change', apply),
    edit: guarded('change', editable.edit),
    undo: guarded('change', editable.undo),
    redo: guarded('change', editable.redo),
    setWidgets: guarded('change', setWidgets),
    setSamples: guarded('change', setSamples),
    moveWidget: guarded('change', list.moveWidget),
    removeWidget: guarded('change', list.removeWidget),
    addWidget: guarded('change', list.addWidget),
    importWidgets: guarded('change', list.importWidgets),
  }

  const editor: EditorState = reactive({
    props: computed(() => props),
    kit: look.lookKit,
    vars: look.vars,
    icons: look.icons,
    themeScope: look.themeScope,
    widgets,
    selectedId,
    selected,
    node,
    selectedNode: computed(() => (selected.value && node.value ? findNode(selected.value.root, node.value) : undefined)),
    hovered,
    pointer,
    mode,
    simple,
    canvas,
    coveredBottom: 0,
    coveredSides,
    drawnWidths: {},
    variant,
    following,
    drawnIds,
    pinned,
    samples,
    ...preview,
    theme,
    themes,
    context: reader.context,
    // As it is: its functions log, and a reactive copy would make each a new one.
    readerContext: shallowRef(reader.readerContext),
    readerKit: reader.readerKit,
    actionsLog: reader.actionsLog,
    clearActionsLog: reader.clearActionsLog,
    issues,
    shadowed,
    kept: computed(() => props.kept ?? {}),
    compact,
    bottomCompact,
    text: editable.text,
    parseError: editable.parseError,
    canUndo: editable.history.canUndo,
    canRedo: editable.history.canRedo,
    jsonBox,
    // As useDocks made it, its refs unwrapped by the docks' own parts, not here.
    docks: shallowRef(docks),
    notify: useNotify(),
    open: { palette: false, shortcuts: false, newWidget: false, import: false, export: false, match: false, variants: false },
    tour: undefined,
    ...plugins,
    resetDocks: docks.resetDocks,
    selectNode: (id: string | undefined) => (node.value = id),
    ...edits,
    guardEdits,
    ...useTried(),
    shown: docks.shown,
    showPanel: docks.showPanel,
    togglePanel: docks.togglePanel,
    showInJson,
  })
  for (const plugin of props.plugins ?? []) plugin.setup?.(editor)
  return editor
}

function edited(current: Definition, edit: (draft: Definition) => void): Definition {
  const draft = clone(current)
  edit(draft)
  return draft
}

export const provideEditor = (editor: EditorState) => provide(EDITOR, editor)

// The editor's own parts: the shell's state too.
export function useEditorState(): EditorState {
  const editor = inject(EDITOR)
  if (!editor) throw new Error('[curlytail] An editor’s part is drawn inside <CurlytailEditor>, or below provideEditor().')
  return editor
}

// A plugin's part: what it may rely on.
export const useEditor = (): Editor => useEditorState()
