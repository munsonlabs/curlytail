import { isRecord } from '../../definitions/isRecord'
import { isStyleValue } from '../../definitions/styles'
import { BAND_PROPERTIES } from '../sections'

const SETS = BAND_PROPERTIES.join(', ')

export function bandProblems(style: unknown): string[] {
  if (style === undefined) return []
  if (!isRecord(style)) return [`A section's style is { ${SETS} }`]
  return Object.entries(style).flatMap(([property, value]) => {
    if (!(BAND_PROPERTIES as readonly string[]).includes(property)) return [`A section's style can't set "${property}": it sets ${SETS}`]
    return isStyleValue(value) ? [] : [`A section's ${property} must be a CSS value that loads nothing`]
  })
}
