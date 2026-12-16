import type { TreeNode } from '@curlytail/core'

const ICONS: Record<string, string> = {
  Stack: 'i-lucide-rows-3',
  Box: 'i-lucide-square',
  Card: 'i-lucide-id-card',
  Repeat: 'i-lucide-repeat',
  Region: 'i-lucide-layout-panel-top',
  Text: 'i-lucide-type',
  Image: 'i-lucide-image',
  Button: 'i-lucide-mouse-pointer-click',
  Link: 'i-lucide-link',
  Spacer: 'i-lucide-space',
  Divider: 'i-lucide-minus',
  Icon: 'i-lucide-smile',
  IconButton: 'i-lucide-circle-dot',
  Slot: 'i-lucide-square-dashed',
}

export const isBuiltIn = (type: string): boolean => Object.hasOwn(ICONS, type)

// A block's type is PascalCase; a component's is its id, kebab-case.
export const iconFor = (type: string): string => ICONS[type] ?? (/^[a-z]/.test(type) ? 'i-lucide-puzzle' : 'i-lucide-box')

export function hintFor(node: TreeNode): string | undefined {
  const bind = node.bind ?? {}
  const bound = bind.text ?? bind.label ?? bind.src ?? bind.items ?? Object.values(bind).find((path) => typeof path === 'string')
  if (bound) return bound
  const text = node.props?.text ?? node.props?.label ?? node.props?.name
  return typeof text === 'string' && text ? `“${text}”` : undefined
}
