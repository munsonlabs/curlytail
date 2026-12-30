import { computed } from 'vue'
import { useCopy } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { findNode, parentOf, slotNames } from '@curlytail/core/editing'
import { addableBlocks } from '../model/blocks'
import { hiddenIn, setHidden } from '../model/fields'
import { fitsIn, slotChoices } from '../model/fits'
import { addBeside, duplicateNode, removeNode, setSlot, wrapInStack } from '../model/nodes'
import { canOutdent, indentNode, indentTarget, moveBy, outdentNode } from '../model/order'
import { designPanelItems } from '../design/designMenu'
import { blockDrop } from './blockDrop'
import { slotLabel } from '../design/fieldLabels'
import { useEditing } from './useEditing'

// The node selected, and everything that can be done to it, as actions and as the menus that offer them.
export function useSelectedNode() {
  const { editor, kit, applyAndSelect } = useEditing()
  const definition = () => editor.selected
  const node = computed(() => (editor.selected && editor.node ? findNode(editor.selected.root, editor.node) : undefined))
  const spec = computed(() => (node.value ? kit.value.blocks[node.value.type] : undefined))
  const isRoot = computed(() => !!node.value && node.value.id === editor.selected?.root.id)
  const parent = computed(() => (editor.selected && node.value ? parentOf(editor.selected.root, node.value.id) : undefined))
  const hidden = computed(() => (editor.selected ? hiddenIn(editor.selected, editor.pinned) : new Set<string>()))
  const editsStructure = computed(() => !!node.value && !editor.pinned && !isRoot.value)

  const apply = (edit: (widget: NonNullable<typeof editor.selected>, id: string) => typeof editor.selected) => {
    const widget = definition()
    if (!widget || !node.value) return
    const next = edit(widget, node.value.id)
    if (next && next !== widget) editor.apply(next)
  }

  function remove() {
    if (!editsStructure.value) return
    const up = parent.value?.id
    apply(removeNode)
    editor.selectNode(up)
  }
  const duplicate = () => editsStructure.value && applyAndSelect(duplicateNode(definition()!, node.value!.id))
  const wrap = () => editsStructure.value && applyAndSelect(wrapInStack(definition()!, node.value!.id))
  const move = (by: number) => !isRoot.value && apply((widget, id) => moveBy(widget, editor.pinned, id, by))
  const toggleHidden = (id = node.value?.id) =>
    id && editor.pinned && id !== editor.selected?.root.id && editor.apply(setHidden(definition()!, editor.pinned, id, !hidden.value.has(id)))
  const removeOrHide = () => (editor.pinned ? toggleHidden() : remove())
  const selectContainer = () => parent.value && editor.selectNode(parent.value.id)
  const canIndent = computed(() => editsStructure.value && !!indentTarget(kit.value, definition()!, node.value!.id))
  const canMoveOut = computed(() => editsStructure.value && canOutdent(definition()!, node.value!.id))

  // The page's other parts whose root would take it, as a webview's are: it moves to the end of one, one step to undo.
  // Named by their widgets, as a layout part's widgets all have its one part name.
  const partItems = computed((): BaseMenuItem[] => {
    const moving = node.value
    if (!moving || !editsStructure.value) return []
    const from = { widget: editor.selectedId!, node: moving.id }
    return Object.keys(editor.kept)
      .flatMap((id) => editor.widgets.find((each) => each.id === id && id !== editor.selectedId) ?? [])
      .filter((widget) => fitsIn(kit.value, widget, widget.root.id, undefined, moving.type))
      .map((widget) => ({
        label: `Move to ${widget.name ?? widget.id}`,
        icon: 'i-lucide-move-right',
        onSelect: () => void blockDrop.drop(editor, widget.id, { from }, widget.root.id, 'inside'),
      }))
  })

  const ai = computed(() => editor.service('ai'))
  const copy = useCopy()
  const copyJson = () => node.value && void copy(JSON.stringify(node.value, null, 2), `Copied #${node.value.id} as JSON`)

  const fits = (type: string, where: 'inside' | 'after', slot?: string) =>
    where === 'inside'
      ? fitsIn(kit.value, definition()!, node.value!.id, slot, type)
      : !!parent.value && fitsIn(kit.value, definition()!, parent.value.id, node.value!.slot, type)
  const blockItems = (where: 'inside' | 'after', slot?: string): BaseMenuItem[] =>
    addableBlocks(kit.value, definition())
      .filter(({ type }) => fits(type, where, slot))
      .map(({ type, label, icon }) => ({
        label,
        icon,
        onSelect: () => applyAndSelect(addBeside(kit.value, definition()!, node.value!.id, type, where, slot)),
      }))

  // Inside a container, by its slots when it has any; after anything else; both for a container that isn't the root.
  const addItems = computed((): BaseMenuItem[][] => {
    if (!node.value || editor.pinned) return []
    if (!spec.value?.container) return [blockItems('after')]
    const slots = slotNames(spec.value)
    const inside = slots.length
      ? [undefined, ...slots]
          .map((slot) => ({
            label: `In the ${slotLabel(slot, node.value!.type).toLowerCase()}`,
            icon: 'i-lucide-square-dashed',
            children: blockItems('inside', slot),
          }))
          .filter((item) => item.children.length)
      : blockItems('inside')
    const after = isRoot.value ? [] : blockItems('after')
    return after.length ? [inside, [{ label: 'After this instead', icon: 'i-lucide-arrow-down-to-line', children: after }]] : [inside]
  })
  const canAdd = computed(() => addItems.value.some((group) => group.length))

  const slotItems = computed((): BaseMenuItem[] => {
    if (!node.value || !parent.value) return []
    const chosen = node.value.slot
    return slotChoices(kit.value, definition()!, node.value.id).map((slot) => ({
      label: slotLabel(slot, parent.value!.type),
      type: 'checkbox' as const,
      checked: chosen === slot,
      onSelect: () => apply((widget, id) => setSlot(widget, id, slot)),
    }))
  })

  // The right-click menu: asking the AI only when a plugin provides it.
  const menu = computed((): BaseMenuItem[][] => [
    ...(ai.value && node.value
      ? [[{ label: 'Ask the AI about this…', icon: 'i-lucide-sparkles', onSelect: () => ai.value?.ask(`#${node.value!.id}: `) }]]
      : []),
    [
      { label: 'Duplicate', icon: 'i-lucide-copy', kbds: ['meta', 'd'], disabled: !editsStructure.value, onSelect: duplicate },
      { label: 'Wrap in a Stack', icon: 'i-lucide-rows-3', disabled: !editsStructure.value, onSelect: wrap },
      { label: 'Move up', icon: 'i-lucide-arrow-up', kbds: ['meta', 'arrowup'], disabled: isRoot.value, onSelect: () => move(-1) },
      { label: 'Move down', icon: 'i-lucide-arrow-down', kbds: ['meta', 'arrowdown'], disabled: isRoot.value, onSelect: () => move(1) },
      { label: 'Select its container', icon: 'i-lucide-arrow-up-left', disabled: !parent.value, onSelect: selectContainer },
    ],
    partItems.value,
    [
      { label: 'Copy as JSON', icon: 'i-lucide-clipboard', onSelect: copyJson },
      // The JSON is Full's: Simple has no panel to show it in.
      ...(editor.simple
        ? []
        : [{ label: 'Show in the JSON', icon: 'i-lucide-braces', onSelect: () => node.value && void editor.showInJson(node.value.id) }]),
    ],
    [
      editor.pinned
        ? {
            label: node.value && hidden.value.has(node.value.id) ? 'Show in this variant' : 'Hide in this variant',
            icon: 'i-lucide-eye-off',
            disabled: isRoot.value,
            onSelect: () => toggleHidden(),
          }
        : { label: 'Delete', icon: 'i-lucide-trash-2', color: 'error', kbds: ['backspace'], disabled: isRoot.value, onSelect: remove },
    ],
  ])

  const moreItems = computed((): BaseMenuItem[][] => [
    ...menu.value,
    [
      {
        label: 'Into the container above',
        icon: 'i-lucide-indent-increase',
        disabled: !canIndent.value,
        onSelect: () => apply((w, id) => indentNode(kit.value, w, id)),
      },
      { label: 'Out of its container', icon: 'i-lucide-indent-decrease', disabled: !canMoveOut.value, onSelect: () => apply(outdentNode) },
      ...(slotItems.value.length
        ? [{ label: `Slot in the ${parent.value?.type}`, icon: 'i-lucide-panels-top-left', disabled: !!editor.pinned, children: slotItems.value }]
        : []),
    ],
    designPanelItems(editor),
  ])

  return {
    editor,
    kit,
    node,
    spec,
    isRoot,
    parent,
    hidden,
    duplicate,
    wrap,
    move,
    remove,
    removeOrHide,
    toggleHidden,
    addItems,
    canAdd,
    menu,
    moreItems,
  }
}
