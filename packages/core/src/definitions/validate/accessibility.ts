import type { Definition, Problem, TreeNode } from '../../types'
import { walk } from '../tree'

const isBound = (node: TreeNode, prop: string): boolean => typeof node.bind?.[prop] === 'string'

const hasWords = (node: TreeNode, prop: string): boolean => {
  const value = node.props?.[prop]
  return isBound(node, prop) || (typeof value === 'string' && value.trim() !== '')
}

function nodeWarning(node: TreeNode): string | undefined {
  // An empty alt is a choice, for an image that's only decoration; none at all is an oversight.
  if (node.type === 'Image' && node.props?.alt === undefined && !isBound(node, 'alt'))
    return 'This image has no alt text: bind it to a caption or a title, or set it empty if the image is only decoration.'
  // Its spec's default label, "Button", says nothing of what it does.
  if (node.type === 'IconButton' && !hasWords(node, 'label')) return 'This icon button has no label to read out: say what tapping it does.'
  if (node.type === 'Icon' && node.on?.click && !hasWords(node, 'label')) return 'An icon you can tap needs a label to read out, saying what it does.'
  if (node.type === 'Button' && node.props?.label !== undefined && !hasWords(node, 'label')) return 'This button has no label to read out.'
  if (node.type === 'Link' && node.props?.text !== undefined && !hasWords(node, 'text')) return 'This link has no text to read out.'
  return undefined
}

export function accessibilityWarnings(definition: Definition): Problem[] {
  const warnings: Problem[] = []
  walk(definition.root, (node) => {
    const message = nodeWarning(node)
    if (message) warnings.push({ message, severity: 'warning', nodeId: node.id })
  })
  return warnings
}
