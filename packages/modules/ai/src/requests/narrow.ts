import { isComponent } from '@curlytail/core/editing'
import type { Definition, TreeNode, Variant } from '@curlytail/core'
import { nodesOf } from './nodes'
import { type Look, pixelsOf } from './sizes'

// Whether a widget still reads drawn narrow, worked out from its definition and the theme's sizes, not drawn: advice,
// said once, never a refusal.

// The narrowest a widget is drawn at (a phone, a carousel's slide), and the least room text beside a fixed piece reads in.
const NARROWEST = 280
const LEAST_TEXT = 120

const fixedWidth = (child: TreeNode, look: Look) => (String(child.style?.['flex-shrink']) === '0' ? pixelsOf(child.style?.width, look) : undefined)

const rearrangesNarrow = (variant: Variant, ids: string[]) =>
  (variant.when?.maxWidth != null || !!variant.when?.size?.includes('narrow')) && ids.some((id) => variant.overrides?.[id])

function narrowRows(widget: Definition, look: Look) {
  return nodesOf(widget.root)
    .filter((node) => node.type === 'Stack' && node.props?.direction === 'row' && (node.children?.length ?? 0) > 1)
    .flatMap((row) => {
      const fixed = row.children!.find((child) => fixedWidth(child, look) !== undefined)
      if (!fixed) return []
      const left = NARROWEST - fixedWidth(fixed, look)! - (pixelsOf(row.props?.gap, look) ?? 0)
      if (left >= LEAST_TEXT) return []
      if ((widget.variants ?? []).some((variant) => rearrangesNarrow(variant, [row.id, fixed.id]))) return []
      return [{ row, fixed, left: Math.max(0, Math.round(left)) }]
    })
}

// A widget whose row sets a piece of fixed width (a thumbnail) beside the rest, leaving it too little room drawn
// narrow, with no variant for narrow widths rearranging it: each with what to add.
export function narrowAdvice(widgets: readonly Definition[], look: Look): string[] {
  return widgets
    .filter((widget) => !isComponent(widget))
    .flatMap((widget) =>
      narrowRows(widget, look).map(
        ({ row, fixed, left }) =>
          `"${widget.id}": at ${NARROWEST}px wide (a phone, a carousel's slide), its row "${row.id}" leaves about ${left}px beside "${fixed.id}": add a variant for narrow widths ("group": "layout", "when": { "maxWidth": 360 }) stacking "${fixed.id}" above the rest`,
      ),
    )
}
