import type { Definition, Kit, TreeNode } from '@curlytail/core'
import { isComponent } from '@curlytail/core/definitions'

const ICONS: Record<string, string> = {
  Stack: 'i-lucide-rows-3',
  Box: 'i-lucide-square',
  Card: 'i-lucide-id-card',
  Grid: 'i-lucide-layout-grid',
  Carousel: 'i-lucide-gallery-horizontal',
  Repeat: 'i-lucide-repeat',
  Region: 'i-lucide-layout-panel-top',
  Text: 'i-lucide-type',
  Time: 'i-lucide-clock',
  Image: 'i-lucide-image',
  Avatar: 'i-lucide-circle-user',
  Badge: 'i-lucide-tag',
  Rating: 'i-lucide-star',
  Progress: 'i-lucide-gauge',
  Button: 'i-lucide-mouse-pointer-click',
  Link: 'i-lucide-link',
  Spacer: 'i-lucide-space',
  Divider: 'i-lucide-minus',
  Icon: 'i-lucide-smile',
  IconButton: 'i-lucide-circle-dot',
  Widget: 'i-lucide-layout-template',
  Slot: 'i-lucide-square-dashed',
}

export const isBuiltIn = (type: string): boolean => Object.hasOwn(ICONS, type)

// A block's type is PascalCase; a component's is its id, kebab-case.
export const isComponentType = (type: string): boolean => /^[a-z]/.test(type)

export const iconFor = (type: string, kit?: Kit): string =>
  kit?.blocks[type]?.icon ?? ICONS[type] ?? (isComponentType(type) ? 'i-lucide-puzzle' : 'i-lucide-box')

export const labelFor = (type: string, kit?: Kit): string => kit?.blocks[type]?.label ?? type

export interface AddableBlock {
  type: string
  label: string
  icon: string
  group?: string
  description?: string
}

// A Slot only in a component, never the component being edited (it can't use itself), and never a block its kit has
// retired: it still draws where it's used, but nothing new should use it.
export const addableBlocks = (kit: Kit, definition: Definition | undefined): AddableBlock[] =>
  Object.keys(kit.blocks)
    .filter((type) => !kit.blocks[type]!.retired && (type === 'Slot' ? isComponent(definition) : type !== definition?.id))
    .map((type) => ({
      type,
      label: labelFor(type, kit),
      icon: iconFor(type, kit),
      group: kit.blocks[type]!.group,
      description: kit.blocks[type]!.description,
    }))

// A Slot's name is shown beside its id instead (`slotCalled`).
export function hintFor(node: TreeNode): string | undefined {
  if (node.type === 'Slot') return undefined
  const bind = node.bind ?? {}
  const bound = bind.text ?? bind.label ?? bind.src ?? bind.items ?? Object.values(bind).find((path) => typeof path === 'string')
  if (bound) return bound
  const text = node.props?.text ?? node.props?.label ?? node.props?.name ?? node.props?.widget
  return typeof text === 'string' && text ? `“${text}”` : undefined
}
