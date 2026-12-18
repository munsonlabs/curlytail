import { FEATURES } from './featureList.js'

/** The features this Curlytail knows, by id. */
export const KNOWN_FEATURES = Object.freeze(FEATURES.map((feature) => feature.id))

/** The features of `kind` a value uses, by id. */
export const featuresUsed = (value, kind) => FEATURES.filter((feature) => feature.kind === kind && feature.usedBy(value)).map((feature) => feature.id)

/**
 * The features a value needs that `known` hasn't: those it says it `requires`, else those it uses, so one published
 * before features were said is judged by what's in it.
 */
export function unknownFeatures(value, kind, known = KNOWN_FEATURES) {
  const required = Array.isArray(value.requires) ? value.requires : featuresUsed(value, kind)
  return required.filter((id) => !known.includes(id))
}

/**
 * The value saying the features it uses, as `requires`, for publishing: none, and it says nothing. The same value back
 * when that's what it says already.
 */
export function withRequires(value, kind) {
  const used = featuresUsed(value, kind)
  if (!used.length && value.requires === undefined) return value
  const { requires: _said, ...rest } = value
  return used.length ? { ...rest, requires: used } : rest
}

/** Validation's sentence for features it doesn't know, or undefined when there are none. */
export const featureIssue = (unknown) =>
  unknown.length ? `It needs ${unknown.join(', ')}, which this Curlytail doesn't know: it was made with a newer one` : undefined
