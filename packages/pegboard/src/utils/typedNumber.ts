/**
 * A number as a design tool's field holds it: a number and its unit (`12px`, `1.5rem`, `50%`, or none), read from
 * what's typed, sums included (`12+4`, `(10px - 2) * 3`), and written back as the value to set.
 */

import type { NumberValue, UnitNumber } from '../types/fields'

const NUMBER = /^(-?(?:\d+\.?\d*|\.\d+))([a-z%]*)$/i
const TOKEN = /\s*(?:((?:\d+\.?\d*|\.\d+)[a-z%]*)|([-+*/()]))/iy

/**
 * The number and unit in a value a field is given: `12px`, `50%`, `3` (in `units`' first, or none). Nothing for
 * anything else (an empty value, `auto`, a token).
 */
export function readNumber(value: string | number | null | undefined, units: string[] = []): UnitNumber | undefined {
  if (typeof value === 'number') return Number.isFinite(value) ? { number: value, unit: units[0] ?? '' } : undefined
  const match = NUMBER.exec(String(value ?? '').trim())
  if (!match) return undefined
  return { number: parseFloat(match[1]), unit: match[2].toLowerCase() || (units[0] ?? '') }
}

/** What's typed, as tokens: numbers (with any unit) and the signs of a sum; nothing if anything else is in it. */
function tokenise(text: string): string[] | undefined {
  const tokens: string[] = []
  TOKEN.lastIndex = 0
  while (TOKEN.lastIndex < text.length) {
    const start = TOKEN.lastIndex
    const match = TOKEN.exec(text)
    if (!match) return text.slice(start).trim() ? undefined : tokens
    tokens.push(match[1] ?? match[2])
  }
  return tokens
}

/**
 * A sum's value, worked out by hand (never `eval`): `+ - * /` and brackets, `*` and `/` first. Each number may carry
 * a unit, collected in `units`. Undefined when it isn't a sum.
 */
function sumOf(tokens: string[], units: Set<string>): number | undefined {
  let at = 0
  const peek = () => tokens[at]
  const take = () => tokens[at++]

  function factor(): number {
    const token = take()
    if (token === '-') return -factor()
    if (token === '+') return factor()
    if (token === '(') {
      const inside = sum()
      return take() === ')' ? inside : NaN
    }
    const match = token === undefined ? null : NUMBER.exec(token)
    if (!match) return NaN
    if (match[2]) units.add(match[2].toLowerCase())
    return parseFloat(match[1])
  }
  function product(): number {
    let value = factor()
    while (peek() === '*' || peek() === '/') value = take() === '*' ? value * factor() : value / factor()
    return value
  }
  function sum(): number {
    let value = product()
    while (peek() === '+' || peek() === '-') value = take() === '+' ? value + product() : value - product()
    return value
  }

  const value = sum()
  return at === tokens.length && Number.isFinite(value) ? value : undefined
}

/**
 * What's typed in a field, as a number and unit: `12px`, `1.5rem`, `12+4`, `(10px - 2) * 3`. A number with no unit
 * takes `unit` (the one the field's in); a unit must be one of `units` (none at all, when `units` is empty), and a sum
 * has one unit throughout. Undefined when it can't be read.
 */
export function readTyped(text: string, { units = [], unit = units[0] ?? '' }: { units?: string[]; unit?: string } = {}): UnitNumber | undefined {
  const tokens = tokenise(String(text ?? '').trim())
  if (!tokens?.length) return undefined
  const typedUnits = new Set<string>()
  const number = sumOf(tokens, typedUnits)
  if (number === undefined || typedUnits.size > 1) return undefined
  const typedUnit = [...typedUnits][0] ?? unit
  if (typedUnit && !units.includes(typedUnit)) return undefined
  return { number, unit: typedUnit }
}

/**
 * A number kept within `min` and `max`, and rid of a sum's floating-point dust (`0.1 + 0.2` is `0.3`).
 */
export function clampNumber(number: number, { min = -Infinity, max = Infinity }: { min?: number; max?: number } = {}): number {
  return Math.round(Math.min(max, Math.max(min, number)) * 1000) / 1000
}

/**
 * The value to set: the number and its unit as one string (`12px`), or the number itself when it has none.
 */
export function formatNumber({ number, unit }: UnitNumber): NumberValue {
  return unit ? `${number}${unit}` : number
}
