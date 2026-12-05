import { computed, inject, provide, reactive, ref, shallowRef } from 'vue'
import { clone, findNode, validateDefinition } from '@curlytail/core/editing'

const STUDIO = Symbol('curlytail-studio')

/**
 * A studio's state, for a `kit` and its `widgets`: the widget open (`selected`, by `selectedId`), the node picked in it
 * (`node`, `selectedNode`), and what's wrong with it (`issues`, `validateDefinition`'s). Every edit goes through
 * `apply`, which changes a copy and keeps the widget it replaced, so `undo` brings it back and `redo` takes it again.
 * The widgets it's given are never changed: `widgets` is a new list after each edit.
 */
export function createStudio({ kit, widgets: given = [], selectedId: first }) {
  const widgets = shallowRef(given)
  const selectedId = ref(first ?? given[0]?.id)
  const node = ref()
  const past = shallowRef([])
  const future = shallowRef([])

  const selected = computed(() => widgets.value.find((widget) => widget.id === selectedId.value))
  const selectedNode = computed(() => (selected.value && node.value ? findNode(selected.value.root, node.value) : undefined))
  const issues = computed(() => (selected.value ? validateDefinition(kit, selected.value) : []))

  /** Opens another widget, with nothing picked in it and nothing to undo. */
  function select(id) {
    selectedId.value = id
    node.value = undefined
    past.value = []
    future.value = []
  }

  /** Picks a node of the open widget, by id: what the props panel edits. */
  const selectNode = (id) => (node.value = id)

  /** Puts `next` in the open widget's place: under its new id, when it has one. */
  function write(next) {
    widgets.value = widgets.value.map((widget) => (widget.id === selectedId.value ? next : widget))
    selectedId.value = next.id
  }

  /**
   * Edits the open widget: `edit` is the next definition, or a function given a copy of it to change. What it replaced
   * can be undone.
   */
  function apply(edit) {
    const current = selected.value
    if (!current) return
    let next = edit
    if (typeof edit === 'function') {
      next = clone(current)
      edit(next)
    }
    past.value = [...past.value, current]
    future.value = []
    write(next)
  }

  function undo() {
    const previous = past.value.at(-1)
    if (!previous) return
    past.value = past.value.slice(0, -1)
    future.value = [...future.value, selected.value]
    write(previous)
  }

  function redo() {
    const following = future.value.at(-1)
    if (!following) return
    future.value = future.value.slice(0, -1)
    past.value = [...past.value, selected.value]
    write(following)
  }

  // Refs, so the studio hands out the kit and the widgets as they are: a reactive copy of a kit would wrap its components.
  return reactive({
    kit: shallowRef(kit),
    widgets,
    selectedId,
    selected,
    node,
    selectedNode,
    issues,
    canUndo: computed(() => past.value.length > 0),
    canRedo: computed(() => future.value.length > 0),
    select,
    selectNode,
    apply,
    undo,
    redo,
  })
}

/** Shares a studio with every part below: the canvas, the panels. */
export const provideStudio = (studio) => provide(STUDIO, studio)

/** The studio a part is inside. */
export const useStudio = () => inject(STUDIO)
