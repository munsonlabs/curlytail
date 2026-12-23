import type { JsonSchema } from '../own-login/types'

/**
 * A JSON Schema as the Claude API's structured output takes it (`output_config.format`): every object closed
 * (`additionalProperties: false`), `oneOf` as `anyOf`, and the limits it can't hold an answer to (a number's least, a
 * string's length) said in the part's description instead, so the model still reads them; the studio checks every
 * answer against them. What it can't say at all (a schema that refers to itself, an open object or a map, `not`)
 * makes it `undefined`: the schema is then asked for in words.
 */

interface SchemaNode {
  type?: unknown
  properties?: Record<string, unknown>
  additionalProperties?: unknown
  $defs?: Record<string, unknown>
  $ref?: string
  items?: unknown
  anyOf?: unknown[]
  oneOf?: unknown[]
  allOf?: unknown[]
  [keyword: string]: unknown
}

const UNSUPPORTED = ['not', 'if', 'then', 'else', 'patternProperties', 'propertyNames', 'dependentRequired', 'dependentSchemas', 'prefixItems']

const LEFT_OUT = [
  'minimum',
  'maximum',
  'exclusiveMinimum',
  'exclusiveMaximum',
  'multipleOf',
  'minLength',
  'maxLength',
  'pattern',
  'minItems',
  'maxItems',
  'uniqueItems',
  'minProperties',
  'maxProperties',
]

// The string formats the API holds an answer to: another is said in the description, as a limit is.
const FORMATS = ['date-time', 'time', 'date', 'duration', 'email', 'hostname', 'uri', 'ipv4', 'ipv6', 'uuid']

// What a part of a schema says it is: one that says nothing takes anything, which an answer can't be held to.
const SAYS_WHAT = ['type', '$ref', 'anyOf', 'oneOf', 'allOf', 'enum', 'const', 'properties']

class Unsupported extends Error {}

const refName = (ref: string) => /^#\/\$defs\/([^/]+)$/.exec(ref)?.[1]

function closedObject({ properties, additionalProperties, ...rest }: SchemaNode): SchemaNode {
  if (!properties || (additionalProperties !== undefined && additionalProperties !== false)) throw new Unsupported()
  return {
    ...rest,
    properties: Object.fromEntries(Object.entries(properties).map(([key, part]) => [key, closed(part)])),
    additionalProperties: false,
  }
}

const isLeftOut = ([keyword, value]: [string, unknown]) => LEFT_OUT.includes(keyword) || (keyword === 'format' && !FORMATS.includes(value as string))

// The part without the limits the API can't hold, which its description says instead.
function withLimitsSaid(node: SchemaNode): SchemaNode {
  const limits = Object.entries(node).filter(isLeftOut)
  if (!limits.length) return node
  const said = limits.map(([keyword, value]) => `${keyword} ${JSON.stringify(value)}`).join(', ')
  const kept = Object.fromEntries(Object.entries(node).filter((entry) => !isLeftOut(entry)))
  return { ...kept, description: [node.description, `(${said})`].filter(Boolean).join(' ') }
}

function closed(part: unknown): SchemaNode {
  if (!part || typeof part !== 'object' || Array.isArray(part)) throw new Unsupported()
  const node = part as SchemaNode
  if (UNSUPPORTED.some((keyword) => keyword in node) || !SAYS_WHAT.some((keyword) => keyword in node)) throw new Unsupported()
  // Only a definition is referred to: `#` itself would be the whole schema inside itself.
  if (typeof node.$ref === 'string' && !refName(node.$ref)) throw new Unsupported()
  const { $defs, items, anyOf, oneOf, allOf, ...rest } = withLimitsSaid(node)
  const isObject = rest.type === 'object' || ('properties' in rest && !rest.type)
  const either = [...(anyOf ?? []), ...(oneOf ?? [])]
  return {
    ...(isObject ? closedObject(rest) : rest),
    ...($defs && { $defs: Object.fromEntries(Object.entries($defs).map(([name, def]) => [name, closed(def)])) }),
    ...(items !== undefined && { items: closed(items) }),
    ...(either.length && { anyOf: either.map(closed) }),
    ...(allOf && { allOf: allOf.map(closed) }),
  }
}

// The `$defs` a part refers to, however deep in it.
function refsIn(part: unknown, found = new Set<string>()): Set<string> {
  if (Array.isArray(part)) part.forEach((each) => refsIn(each, found))
  else if (part && typeof part === 'object')
    for (const [keyword, value] of Object.entries(part)) {
      if (keyword === '$ref' && typeof value === 'string' && refName(value)) found.add(refName(value)!)
      else if (keyword !== '$defs') refsIn(value, found)
    }
  return found
}

// Whether a definition refers back to itself, through others or straight: the API takes no schema that does.
function refersToItself(defs: Record<string, unknown>): boolean {
  const reaches = (from: string, seen: Set<string>): boolean =>
    [...refsIn(defs[from])].some((to) => seen.has(to) || (to in defs && reaches(to, new Set([...seen, to]))))
  return Object.keys(defs).some((name) => reaches(name, new Set([name])))
}

/** `schema` as the Claude API's structured output takes it, or `undefined` when it can't. */
export function claudeSchema(schema: JsonSchema | undefined): JsonSchema | undefined {
  if (schema?.type !== 'object') return undefined
  if (refersToItself((schema.$defs as Record<string, unknown> | undefined) ?? {})) return undefined
  try {
    return closed(schema)
  } catch (error) {
    if (error instanceof Unsupported) return undefined
    throw error
  }
}
