import type { StyleRule, StyleValues, Test } from '@curlytail/core'

// A rule being written has no condition yet: an empty one, which does nothing until it's set.
export const emptyRule = (): StyleRule => ({ if: '', style: {} })

export function withStyle(rule: StyleRule, property: string, value: string | number | undefined): StyleRule {
  const { [property]: _replaced, ...style }: StyleValues = rule.style ?? {}
  return { ...rule, style: value === undefined || value === '' ? style : { ...style, [property]: value } }
}

export const withCondition = (rule: StyleRule, test: Test | undefined): StyleRule => ({ ...rule, if: test ?? '' })

export const replaceRule = (rules: readonly StyleRule[], index: number, rule: StyleRule) => rules.map((each, at) => (at === index ? rule : each))

export const removeRule = (rules: readonly StyleRule[], index: number) => rules.filter((_, at) => at !== index)
