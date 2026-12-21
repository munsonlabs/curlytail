import type { TemplateSide } from '../../types'
import type { Three } from './threeWay'
import { nodeType } from './units'
import type { Spot } from './units'

export const SIDE_WORDS: Record<TemplateSide, string> = { library: 'this library', template: 'the template' }

export function nodeWords(three: Three, id: string): string {
  const sides = [three.library, three.template, three.base]
  const named = sides.map((units) => units.words?.get(id)).find((each) => each !== undefined)
  if (named) return named
  const type = sides.map((units) => nodeType(units, id)).find((each) => typeof each === 'string')
  return type ? `${type} "${id}"` : `"${id}"`
}

const NAMED_WORDS: Record<string, (name: string) => string> = {
  props: (name) => `"${name}"`,
  bind: (name) => `"${name}" binding`,
  on: (name) => `"${name}" action`,
  style: (name) => `"${name}" style`,
  bindStyle: (name) => `bound "${name}" style`,
  vars: (name) => `"${name}" token`,
  state: (name) => `"${name}" state`,
  fetch: (name) => `"${name}" fetch`,
  span: (name) => `width at ${name}`,
  rows: (name) => `height at ${name}`,
  fill: (name) => ({ take: 'items taken', where: 'rules', widgets: 'widgets' })[name] ?? `"${name}" fill`,
  widths: (name) => `width of "${name}"`,
}
const WHOLE_WORDS: Record<string, string> = {
  if: 'condition',
  styleWhen: 'style rules',
  when: 'rule',
  type: 'block',
  hidden: 'hiding',
  match: 'pages it’s for',
  repeat: 'repeating',
}

export function spotWords(three: Three, { variant, node, field, name }: Spot): string {
  const named = name === null ? (WHOLE_WORDS[field] ?? field) : (NAMED_WORDS[field]?.(name) ?? `${field} "${name}"`)
  const what = node === null && variant === null && field === 'props' && name !== null ? `"${name}" prop` : named
  if (node !== null) return `${nodeWords(three, node)}'s ${what}${variant === null ? '' : ` in variant "${variant}"`}`
  return variant === null ? `the ${what}` : `variant "${variant}"'s ${what}`
}

export function valueWords(value: unknown): string {
  if (value === undefined) return 'nothing'
  const text = JSON.stringify(value)
  return text.length > 40 ? `${text.slice(0, 39)}…` : text
}

export function placeWords(three: Three, side: TemplateSide, spot: Pick<Spot, 'variant' | 'node'>): string {
  const units = three[side]
  if (spot.node === null) {
    const after = units.variants[units.variants.indexOf(spot.variant!) - 1]
    return after ? `After variant "${after}"` : 'First of the variants'
  }
  const parent = units.parents.get(spot.node)!
  const siblings = units.children.get(parent) ?? []
  const after = siblings[siblings.indexOf(spot.node) - 1]
  return after ? `In ${nodeWords(three, parent)}, after ${nodeWords(three, after)}` : `First in ${nodeWords(three, parent)}`
}
