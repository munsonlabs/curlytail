import type { Definition, Kit, Problem } from '../../types'
import { retiredIn } from '../retired'

export const retiredWarnings = (kit: Kit, definition: Definition): Problem[] =>
  retiredIn(kit, definition).map(({ nodeId, block, replacement }) => ({
    nodeId,
    severity: 'warning',
    message: replacement
      ? `${block} is retired: it still draws, but use ${replacement} instead.`
      : `${block} is retired: it still draws, but use another block for anything new.`,
  }))
