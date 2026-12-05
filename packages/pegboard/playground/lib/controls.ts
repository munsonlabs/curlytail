import type { ComponentReference, PropReference } from './api'

export interface Controls {
  of: string
  values?: Record<string, unknown>
  choices?: Record<string, unknown[]>
  /** It fills the width it's given (a slider, a bar): the stage gives it a field's, or it would have none. */
  wide?: boolean
}

export type ControlKind = 'switch' | 'text' | 'select' | 'number'

export interface Control {
  prop: string
  label: string
  kind: ControlKind
  choices?: unknown[]
  text: string
}

type Part = Pick<ComponentReference, 'props' | 'models'>

/**
 * The value a prop's default stands for, as `api.ts` reads it from the source: `'Save'`, `4000`, `false`; nothing
 * for one it can't say (a function, `undefined`).
 */
export function defaultValue(written: string): string | number | boolean | undefined {
  if (/^'.*'$/.test(written)) return written.slice(1, -1)
  if (written === 'true' || written === 'false') return written === 'true'
  if (/^-?\d+(\.\d+)?$/.test(written)) return Number(written)
  return undefined
}

export function controlsFor(part: Part, { values = {}, choices = {} }: Partial<Controls> = {}): Control[] {
  const itemValues = Array.isArray(values.items)
    ? values.items.map((item: { value?: unknown } | undefined) => item?.value).filter((value) => value !== undefined)
    : []
  const model = part.models.find((each) => each.name === 'v-model')
  const settable = [
    ...(model
      ? [{ name: 'modelValue', label: 'v-model', type: model.type, text: 'Its value.', options: itemValues.length ? itemValues : undefined }]
      : []),
    ...part.props.map((prop) => ({ ...prop, label: prop.name })),
  ]
  return settable.flatMap((prop) => {
    const offered = choices[prop.name] ?? prop.options
    const kind = kindOf(prop.type, offered)
    return kind ? [{ prop: prop.name, label: prop.label, kind, choices: offered, text: prop.text }] : []
  })
}

function kindOf(type: string, choices?: unknown[]): ControlKind | undefined {
  if (choices?.length) return 'select'
  if (type === 'boolean') return 'switch'
  if (type === 'number') return 'number'
  if (type === 'string') return 'text'
  return undefined
}

export function startingValues(part: Pick<Part, 'props'>, { values = {} }: Partial<Controls> = {}): Record<string, unknown> {
  const defaults = Object.fromEntries(part.props.map((prop) => [prop.name, defaultValue(prop.default)]).filter(([, value]) => value !== undefined))
  return { ...defaults, ...structuredClone(values) }
}

/** The values as the part is given them: a field emptied is a prop left out, unless the prop's own default is a string. */
export function givenValues(part: Pick<Part, 'props'>, values: Record<string, unknown>): Record<string, unknown> {
  const emptied = (name: string) =>
    values[name] === '' && typeof defaultValue(part.props.find((prop) => prop.name === name)?.default ?? '') !== 'string'
  return Object.fromEntries(Object.entries(values).filter(([name]) => !emptied(name)))
}

const kebab = (name: string) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)

/** A value as JavaScript is written: strings in single quotes, keys bare where they can be. */
export function literal(value: unknown): string {
  if (typeof value === 'string') return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`
  if (Array.isArray(value)) return `[${value.map(literal).join(', ')}]`
  if (value && typeof value === 'object') {
    const entries = Object.entries(value).map(([key, inner]) => `${/^[A-Za-z_$][\w$]*$/.test(key) ? key : literal(key)}: ${literal(inner)}`)
    return entries.length ? `{ ${entries.join(', ')} }` : '{}'
  }
  return String(value)
}

/** One attribute of the markup, or nothing for a value the part would take anyway. */
function attribute(prop: Pick<PropReference, 'name' | 'default' | 'required'>, value: unknown): string | undefined {
  const name = kebab(prop.name)
  if (value === undefined || (!prop.required && value === defaultValue(prop.default))) return undefined
  if (value === true) return name
  if (typeof value === 'string') return `${name}="${value.replace(/"/g, '&quot;')}"`
  return `:${name}="${literal(value).replace(/"/g, '&quot;')}"`
}

/**
 * The live instance as markup to paste: `<Name … />`, its v-model as `v-model="value"`, and each prop that isn't what
 * it would be anyway; broken onto a line each when it's long.
 */
export function markupFor(name: string, part: Part, values: Record<string, unknown>): string {
  const given = givenValues(part, values)
  const attributes: string[] = []
  if (part.models.some((each) => each.name === 'v-model')) attributes.push('v-model="value"')
  for (const prop of part.props) {
    const written = attribute(prop, given[prop.name])
    if (written) attributes.push(written)
  }
  const oneLine = `<${name}${attributes.map((each) => ` ${each}`).join('')} />`
  if (oneLine.length <= 80) return oneLine
  return `<${name}\n${attributes.map((each) => `  ${each}\n`).join('')}/>`
}
