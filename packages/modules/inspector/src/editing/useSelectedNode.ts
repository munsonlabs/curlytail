import { computed } from 'vue'
import { useCopy } from '@curlytail/pegboard'
import type { BaseMenuItem } from '@curlytail/pegboard'
import { findNode, parentOf, slotAccepts, slotNames } from '@curlytail/core/editing'
import { addableBlocks } from '../model/blocks'
import { hiddenIn, setHidden } from '../model/fields'
import { fitsIn, slotsFor } from '../model/fits'
import { addBeside, duplicateNode, removeNode, setSlot, wrapInStack } from '../model/nodes'
import { canOutdent, indentNode, indentTarget, moveBy, outdentNode } from '../model/order'
import { designPanelItems } from '../design/designMenu'
import { slotLabel } from '../design/fieldLabels'
import { useEditing } from './useEditing'

// The node selected, and everything that can be done to it, as actions and as the menus that offer them.
export function useSelectedNode() {
  const { studio, kit, applyAndSelect } = useEditing()
  const definition = () => studio.selected
  const node = computed(() => (studio.selected && studio.node ? findNode(studio.selected.root, studio.node) : undefined))
  const spec = computed(() => (node.value ? kit.value.blocks[node.value.type] : undefined))
  const isRoot = computed(() => !!node.value && node.value.id === studio.selected?.root.id)
  const parent = computed(() => (studio.selected && node.value ? parentOf(studio.selected.root, node.value.id) : undefined))
  const hidden = computed(() => (studio.selected ? hiddenIn(studio.selected, studio.pinned) : new Set<string>()))
  const editsStructure = computed(() => !!node.value && !studio.pinned && !isRoot.value)

  const apply = (edit: (widget: NonNullable<typeof studio.selected>, id: string) => typeof studio.selected) => {
    const widget = definition()
    if (!widget || !node.value) return
    const next = edit(widget, node.value.id)
    if (next && next !== widget) studio.apply(next)
  }

  function remove() {
    if (!editsStructure.value) return
    const up = parent.value?.id
    apply(removeNode)
    studio.selectNode(up)
  }
  const duplicate = () => editsStructure.value && applyAndSelect(duplicateNode(definition()!, node.value!.id))
  const wrap = () => editsStructure.value && applyAndSelect(wrapInStack(definition()!, node.value!.id))
  const move = (by: number) => !isRoot.value && apply((widget, id) => moveBy(widget, studio.pinned, id, by))
  const toggleHidden = (id = node.value?.id) =>
    id && studio.pinned && id !== studio.selected?.root.id && studio.apply(setHidden(definition()!, studio.pinned, id, !hidden.value.has(id)))
  const removeOrHide = () => (studio.pinned ? toggleHidden() : remove())
  const selectContainer = () => parent.value && studio.selectNode(parent.value.id)
  const canIndent = computed(() => editsStructure.value && !!indentTarget(kit.value, definition()!, node.value!.id))
  const canMoveOut = computed(() => editsStructure.value && canOutdent(definition()!, node.value!.id))

  const ai = computed(() => studio.service('ai') as { ask(prompt: string): void } | undefined)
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
    if (!node.value || studio.pinned) return []
    if (!spec.value?.container) return [blockItems('after')]
    const slots = slotNames(spec.value)
    const inside = slots.length
      ? [undefined, ...slots]
          .map((slot) => ({ label: `In the ${slotLabel(slot).toLowerCase()}`, icon: 'i-lucide-square-dashed', children: blockItems('inside', slot) }))
          .filter((item) => item.children.length)
      : blockItems('inside')
    const after = isRoot.value ? [] : blockItems('after')
    return after.length ? [inside, [{ label: 'After this instead', icon: 'i-lucide-arrow-down-to-line', children: after }]] : [inside]
  })
  const canAdd = computed(() => addItems.value.some((group) => group.length))

  const slotItems = computed((): BaseMenuItem[] => {
    if (!node.value || isRoot.value || !parent.value) return []
    const slots = slotsFor(kit.value, definition()!, node.value.id)
    if (!slots.length) return []
    const parentSpec = kit.value.blocks[parent.value.type]
    const chosen = node.value.slot
    return [undefined, ...slots]
      .filter((slot) => slotAccepts(parentSpec, slot, node.value!.type))
      .map((slot) => ({
        label: slotLabel(slot),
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
    [
      { label: 'Copy as JSON', icon: 'i-lucide-clipboard', onSelect: copyJson },
      { label: 'Show in the JSON', icon: 'i-lucide-braces', onSelect: () => node.value && void studio.showInJson(node.value.id) },
    ],
    [
      studio.pinned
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
        ? [{ label: `Slot in the ${parent.value?.type}`, icon: 'i-lucide-panels-top-left', disabled: !!studio.pinned, children: slotItems.value }]
        : []),
    ],
    designPanelItems(studio),
  ])

  return {
    studio,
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
