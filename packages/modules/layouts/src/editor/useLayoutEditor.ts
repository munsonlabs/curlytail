import { computed, type InjectionKey, inject, provide, reactive, ref, shallowRef, watch } from 'vue'
import type { Breakpoint, Definition, Kit, LayoutDefinition, SchemePreference } from '@curlytail/core'
import { SCREENS } from '@curlytail/core/layout'
import { clone, validateLayout } from '@curlytail/core/editing'
import { useEditableDocument } from '@curlytail/pegboard/json'
import { NARROW_BELOW, undoControls, usePageScheme, useStored } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { useDocks } from '@curlytail/pegboard/docks'
import type { DockPanel } from '@curlytail/pegboard/docks'
import { addFillWidget } from '../model/fillWidgets'
import { moveSlot, orderIn, sectionOf } from '../model/order'
import { effectiveSlot, removeSlot, setAt, setSlotField } from '../model/slots'
import type { EditorMode } from '@curlytail/editor'
import type { Pinned, SlotFillDrop, SlotMove, SlotResize } from '../types'

export interface LayoutEditorProps {
  layout: LayoutDefinition
  kit: Kit
  samples?: readonly unknown[]
  definitions?: readonly Definition[]
  context?: Record<string, unknown>
  // The page's own commands, given the layout's undoable `apply`: in the toolbar's ⋯ once its trailing slot is compact.
  menu?: (apply: (next: LayoutDefinition) => void) => BaseMenuItem[]
}

export interface LayoutEditorOptions {
  write: (layout: LayoutDefinition) => void
  panels: (simple: boolean) => DockPanel[]
}

const SCREEN_ICONS = { phone: 'i-lucide-smartphone', tablet: 'i-lucide-tablet', desktop: 'i-lucide-monitor' }

export const WIDTHS = SCREENS.map((screen) => ({
  value: screen.breakpoint,
  label: `${screen.label}, ${screen.preview}px`,
  width: screen.preview,
  icon: SCREEN_ICONS[screen.id],
}))

// With less room than this beside the panels, they float over the canvas rather than squeeze it.
const CANVAS_MIN = 520

export function createLayoutEditor(props: LayoutEditorProps, { write, panels }: LayoutEditorOptions) {
  const layout = computed(() => props.layout)
  const document = useEditableDocument<LayoutDefinition>({
    current: () => layout.value,
    write,
    check: (next) => (next.id !== layout.value.id ? 'Its id stays as it is: rename it from the list' : undefined),
  })
  const history = undoControls({
    undo: document.undo,
    redo: document.redo,
    canUndo: document.history.canUndo,
    canRedo: document.history.canRedo,
  })
  const apply = (next: LayoutDefinition, options?: { record?: boolean }) => {
    if (next !== layout.value) document.apply(next, options)
  }

  // On a phone, a phone's page to start: a desktop's would be drawn too small to edit.
  const breakpoint = ref<Breakpoint>(window.innerWidth < NARROW_BELOW ? 'sm' : 'lg')
  const width = computed(() => WIDTHS.find((each) => each.value === breakpoint.value)!.width)
  const scheme = ref<SchemePreference>('auto')
  const pageScheme = usePageScheme()
  const drawnScheme = computed(() => (scheme.value === 'auto' ? pageScheme.value : scheme.value))

  const mode = useStored<EditorMode>('curlytail-layouts:mode', 'simple')
  const simple = computed(() => mode.value === 'simple')
  const pinned = ref<Pinned>('auto')
  const editing = computed(() => (pinned.value === 'auto' || pinned.value === 'base' ? undefined : pinned.value))
  // A variant is Full's: going Simple edits the base again.
  watch(simple, (on) => on && (pinned.value = 'auto'))
  const drawnWith = ref('base')
  const selected = ref<string>()

  // Who's reading, changed here to see what that reader gets, never the app's own; an app that gives none draws with none.
  const reading = reactive<Record<string, unknown>>({ ...props.context })
  const context = computed(() => (props.context ? reading : undefined))

  const definitions = computed(() => props.definitions ?? [])
  const issues = computed(() => validateLayout(props.kit, layout.value, { definitions: definitions.value }))

  const docks = useDocks({ panels: () => panels(simple.value), storageKey: 'curlytail-layouts', canvasMin: CANVAS_MIN })

  // A drag of an edge changes the slot as it goes, and is one undo step once it's let go.
  let resizedFrom: LayoutDefinition | undefined
  function resize({ id, field, value, done }: SlotResize) {
    resizedFrom ??= clone(layout.value)
    apply(setAt(layout.value, editing.value, id, field, breakpoint.value, value), { record: false })
    if (!done) return
    document.history.record(resizedFrom)
    resizedFrom = undefined
  }

  // Let go over a slot in another section, it stays where it is.
  function move({ id, to, before }: SlotMove) {
    const section = sectionOf(layout.value, id)
    if (section !== sectionOf(layout.value, to)) return
    const others = orderIn(layout.value, editing.value, section).filter((each) => each !== id)
    apply(moveSlot(layout.value, editing.value, id, others.indexOf(to) + (before ? 0 : 1)))
  }

  function fill({ id, entry }: SlotFillDrop) {
    const current = effectiveSlot(layout.value, editing.value, id)?.fill
    apply(setSlotField(layout.value, editing.value, id, 'fill', addFillWidget(current, entry)))
    selected.value = id
  }

  function removeSelected() {
    if (!selected.value || editing.value) return
    apply(removeSlot(layout.value, selected.value))
    selected.value = undefined
  }

  return reactive({
    props,
    layout,
    text: document.text,
    parseError: document.parseError,
    edit: document.edit,
    apply,
    history,
    breakpoint,
    width,
    scheme,
    drawnScheme,
    mode,
    simple,
    pinned,
    editing,
    drawnWith,
    selected,
    reading,
    context,
    definitions,
    issues,
    // As useDocks made it, its refs unwrapped by the docks' own parts, not here.
    docks: shallowRef(docks),
    compact: 0,
    variantsOpen: false,
    canvas: undefined as HTMLElement | undefined,
    resize,
    move,
    fill,
    removeSelected,
  })
}

export type LayoutEditorState = ReturnType<typeof createLayoutEditor>

const EDITOR: InjectionKey<LayoutEditorState> = Symbol('curlytail-layout-editor')

export const provideLayoutEditor = (editor: LayoutEditorState) => provide(EDITOR, editor)

export function useLayoutEditor(): LayoutEditorState {
  const editor = inject(EDITOR)
  if (!editor) throw new Error('[curlytail] useLayoutEditor() is only for the parts a <LayoutEditor> draws.')
  return editor
}
