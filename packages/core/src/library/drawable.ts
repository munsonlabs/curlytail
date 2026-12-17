import { isFilledString } from '../definitions/isFilledString'
import { isRecord } from '../definitions/isRecord'
import type { Problem } from '../types'

const isOptionalList = (value: unknown, each: (one: unknown) => boolean): boolean =>
  value === undefined || (Array.isArray(value) && value.every(each))

const isNode = (node: unknown): boolean =>
  isRecord(node) && isFilledString(node.id) && isFilledString(node.type) && isOptionalList(node.children, isNode)

const isWidgetVariant = (variant: unknown): boolean =>
  isRecord(variant) &&
  isFilledString(variant.id) &&
  (variant.overrides === undefined || (isRecord(variant.overrides) && Object.values(variant.overrides).every(isRecord)))

// What drawing a widget reads without looking, so a file that isn't the widget its index says is skipped, not drawn.
// The rest of its shape is the checker's, for a library not checked against this very kit.
export function drawableProblems(given: unknown): Problem[] {
  if (!isRecord(given)) return [{ message: 'A widget is an object: { "version", "id", "root" }' }]
  if (!isFilledString(given.id)) return [{ message: 'A widget needs an id' }]
  if (!isNode(given.root)) return [{ message: "A widget's root is a node, and so is each of its children: an object with an id and a type" }]
  if (!isOptionalList(given.variants, isWidgetVariant)) return [{ message: '"variants" is a list of variants, each an object with an id' }]
  return []
}

const isSection = (section: unknown): boolean => isRecord(section) && isOptionalList(section.slots, isRecord)

const isLayoutVariant = (variant: unknown): boolean => isRecord(variant) && isOptionalList(variant.order, isFilledString)

// The same for a layout: its sections, their slots and its variants each an object, in lists.
export const isDrawableLayout = (given: unknown): boolean =>
  isRecord(given) && isFilledString(given.id) && isOptionalList(given.sections, isSection) && isOptionalList(given.variants, isLayoutVariant)
