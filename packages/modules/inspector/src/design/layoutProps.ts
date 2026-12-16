import type { BlockSpec, TreeNode } from '@curlytail/core'
import type { AlignPlace, Alignment } from '@curlytail/pegboard'

const LAYOUT_PROPS = ['direction', 'align', 'justify', 'gap', 'wrap']

export const layoutPropsOf = (spec: BlockSpec | undefined): string[] => LAYOUT_PROPS.filter((name) => spec?.props[name])

export const propOf = (node: TreeNode, spec: BlockSpec | undefined, name: string): unknown => node.props?.[name] ?? spec?.props[name]?.default

// `justify`'s spread is the whole axis on the grid.
const onGrid = (value: unknown): AlignPlace => (value === 'space-between' ? 'stretch' : ((value as AlignPlace | undefined) ?? 'start'))

// In a column, across is `align` and down is `justify`; in a row, the other way round.
export function gridOf(direction: unknown, align: unknown, justify: unknown): Alignment {
  const cross = onGrid(align)
  const main = onGrid(justify)
  return direction === 'row' ? { x: main, y: cross } : { x: cross, y: main }
}

export function fromGrid(direction: unknown, { x, y }: Alignment): { align: AlignPlace; justify: string } {
  const [align, justify] = direction === 'row' ? [y, x] : [x, y]
  return { align, justify: justify === 'stretch' ? 'space-between' : justify }
}
