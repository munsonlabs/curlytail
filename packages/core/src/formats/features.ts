import type { Definition, FeatureKind, LayoutDefinition } from '../types'
import { FEATURES } from './featureList'

type Featured<Kind extends FeatureKind> = Kind extends 'layout' ? LayoutDefinition : Definition

export const KNOWN_FEATURES: readonly string[] = Object.freeze(FEATURES.map((feature) => feature.id))

export const featuresUsed = <Kind extends FeatureKind>(value: Featured<Kind>, kind: Kind): string[] =>
  FEATURES.filter((feature) => feature.kind === kind && (feature.usedBy as (value: Featured<Kind>) => boolean)(value)).map((feature) => feature.id)

// What it says it requires, else what it uses: one published before features were said is judged by what's in it.
export function unknownFeatures<Kind extends FeatureKind>(value: Featured<Kind>, kind: Kind, known: readonly string[] = KNOWN_FEATURES): string[] {
  const required = Array.isArray(value.requires) ? value.requires : featuresUsed(value, kind)
  return required.filter((id) => !known.includes(id))
}

export function withRequires<Kind extends FeatureKind>(value: Featured<Kind>, kind: Kind): Featured<Kind> {
  const used = featuresUsed(value, kind)
  if (!used.length && value.requires === undefined) return value
  const { requires: _said, ...rest } = value
  return (used.length ? { ...rest, requires: used } : rest) as Featured<Kind>
}

export const featureIssue = (unknown: readonly string[]): string | undefined =>
  unknown.length ? `It needs ${unknown.join(', ')}, which this Curlytail doesn't know: it was made with a newer one` : undefined
