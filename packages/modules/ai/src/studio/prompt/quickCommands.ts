import type { Definition, Kit } from '@curlytail/core'
import { findNode, slug } from '@curlytail/core/editing'
import type { Edit } from '../../requests/index'

const BASE = 'base'

export interface QuickCommandOn {
  definition: Definition
  kit: Kit
  variant: string
}

interface QuickCommand {
  pattern: RegExp
  example: string
  edits(match: RegExpMatchArray, on: QuickCommandOn): Edit[] | undefined
}

// A node by its id, or its id written with spaces ("byline name").
function nodeId(definition: Definition, name: string) {
  const id = name.trim().toLowerCase().replace(/^#/, '').replace(/\s+/g, '-')
  return findNode(definition.root, id) ? id : undefined
}

// In a variant, structure is the base's: what's hidden there is hidden in the variant's overrides.
const hidden = (variant: string, node: string, value: true | null): Edit => ({ op: 'set', variant, path: `overrides.${node}.hidden`, value })

// Prompts exact enough to be edits without a model.
export const QUICK_COMMANDS: QuickCommand[] = [
  {
    pattern: /^(?:remove|delete) (.+)$/i,
    example: 'remove summary',
    edits: ([, name], { definition, variant }) => {
      const node = nodeId(definition, name!)
      if (!node || node === definition.root.id) return undefined
      return variant === BASE ? [{ op: 'remove', node }] : [hidden(variant, node, true)]
    },
  },
  {
    pattern: /^(hide|show) (.+)$/i,
    example: 'hide summary',
    edits: ([, verb, name], { definition, variant }) => {
      const node = nodeId(definition, name!)
      if (!node || variant === BASE) return undefined
      return [hidden(variant, node, verb!.toLowerCase() === 'hide' ? true : null)]
    },
  },
  {
    pattern: /^(?:clamp )?(.+?) (?:to )?(\d+) lines?$/i,
    example: 'title 2 lines',
    edits: ([, name, lines], { definition, variant, kit }) => {
      const node = nodeId(definition, name!)
      if (!node || !kit.blocks[findNode(definition.root, node)!.type]?.props.lines) return undefined
      const value = Number(lines)
      return variant === BASE
        ? [{ op: 'set', node, path: 'props.lines', value }]
        : [{ op: 'set', variant, path: `overrides.${node}.props.lines`, value }]
    },
  },
  {
    pattern: /^(?:set )?accent (?:to )?(.+)$/i,
    example: 'accent #b91c1c',
    edits: ([, colour], { variant }) => [{ op: 'set', ...(variant !== BASE && { variant }), path: 'vars.--w-accent', value: colour!.trim() }],
  },
  {
    pattern: /^rename (?:widget )?(?:to )?(.+)$/i,
    example: 'rename to Columnist card',
    edits: ([, name]) => [{ op: 'set', path: 'name', value: name!.trim() }],
  },
  {
    pattern: /^add variant (.+)$/i,
    example: 'add variant compact',
    edits: ([, label], { definition }) => {
      const id = slug(label!)
      if (!id || definition.variants?.some((variant) => variant.id === id)) return undefined
      return [{ op: 'add-variant', variant: { id, overrides: {} } }]
    },
  },
]

export function quickCommandFor(prompt: string, on: QuickCommandOn): Edit[] | undefined {
  const text = prompt.trim()
  for (const command of QUICK_COMMANDS) {
    const match = text.match(command.pattern)
    const edits = match && command.edits(match, on)
    if (edits) return edits
  }
  return undefined
}
