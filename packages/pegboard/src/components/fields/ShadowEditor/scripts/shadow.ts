import { splitCss } from '../../../../utils/splitCss'
import type { ShadowLayer } from './ShadowEditor.types'

/**
 * A CSS `box-shadow` as an editor holds it: its layers, each `{ inset, x, y, blur, spread, colour }`, the lengths as
 * CSS writes them (`4px`), read from the value and written back.
 */

const LENGTH = /^-?(?:\d+\.?\d*|\.\d+)[a-z%]*$/i

export const newShadowLayer = (): ShadowLayer => ({ inset: false, x: '0px', y: '4px', blur: '12px', spread: '0px', colour: 'rgba(0, 0, 0, 0.15)' })

/** One layer (`inset 0 2px 4px #0003`), or undefined when it isn't one. */
function readLayer(text: string): ShadowLayer | undefined {
  const lengths: string[] = []
  let inset = false
  let colour = ''
  for (const part of splitCss(text, ' ')) {
    if (part.toLowerCase() === 'inset' && !inset) inset = true
    else if (LENGTH.test(part)) lengths.push(part)
    else if (!colour) colour = part
    else return undefined
  }
  if (lengths.length < 2 || lengths.length > 4) return undefined
  const [x, y, blur = '0', spread = '0'] = lengths
  return { inset, x, y, blur, spread, colour }
}

/**
 * A `box-shadow`'s layers, front first; none for `none` or nothing. Undefined when it can't be read (a layer missing
 * its offsets, two colours), for the editor to say so.
 */
export function parseShadow(css: string | null | undefined): ShadowLayer[] | undefined {
  const text = String(css ?? '').trim()
  if (!text || text.toLowerCase() === 'none') return []
  const layers = splitCss(text, ',').map(readLayer)
  return layers.every((layer) => layer !== undefined) ? layers : undefined
}

/**
 * Layers as a `box-shadow`: each `inset? x y blur spread colour`, `none` when there are none.
 */
export function formatShadow(layers: ShadowLayer[]): string {
  if (!layers.length) return 'none'
  const layerCss = ({ inset, x, y, blur, spread, colour }: ShadowLayer) =>
    [inset && 'inset', x || '0', y || '0', blur || '0', spread || '0', colour].filter(Boolean).join(' ')
  return layers.map(layerCss).join(', ')
}
