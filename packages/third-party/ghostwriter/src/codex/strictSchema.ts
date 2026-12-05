/**
 * A JSON Schema as OpenAI's strict structured output takes it, for Codex's `--output-schema`: every object closed
 * (`additionalProperties: false`) with all its properties required, an optional one allowed to be `null` instead.
 * What strict mode can't say (an open object, a map, `oneOf`…) makes it `undefined`: the schema is then asked for in
 * words instead (`askCodex`).
 */
import type { JsonSchema } from '../types'

/** A part of a schema, with the keywords read here. */
interface SchemaNode {
  type?: unknown
  properties?: Record<string, unknown>
  required?: string[]
  additionalProperties?: unknown
  $defs?: Record<string, unknown>
  items?: unknown
  anyOf?: unknown[]
  [keyword: string]: unknown
}

/** Keywords strict mode has no way to hold an answer to. */
const UNSUPPORTED = ['oneOf', 'allOf', 'not', 'patternProperties', 'propertyNames', 'if', 'then', 'else', 'dependentRequired']

class Unsupported extends Error {}

const nullable = (node: SchemaNode): SchemaNode => ({ anyOf: [node, { type: 'null' }] })

function strictObject({ properties, required = [], additionalProperties, ...rest }: SchemaNode): SchemaNode {
  if (!properties || (additionalProperties !== undefined && additionalProperties !== false)) throw new Unsupported()
  const keys = Object.keys(properties)
  return {
    ...rest,
    properties: Object.fromEntries(keys.map((key) => [key, required.includes(key) ? strict(properties[key]) : nullable(strict(properties[key]))])),
    required: keys,
    additionalProperties: false,
  }
}

function strict(part: unknown): SchemaNode {
  if (!part || typeof part !== 'object' || Array.isArray(part)) throw new Unsupported()
  const node = part as SchemaNode
  if (UNSUPPORTED.some((keyword) => keyword in node)) throw new Unsupported()
  // Every part says what it is: a schema that takes anything (`{}`) isn't one strict mode has.
  if (!['type', '$ref', 'anyOf', 'enum', 'const', 'properties'].some((keyword) => keyword in node)) throw new Unsupported()
  const { $defs, items, anyOf, ...rest } = node
  const isObject = rest.type === 'object' || ('properties' in rest && !rest.type)
  return {
    ...(isObject ? strictObject(rest) : rest),
    ...($defs && { $defs: Object.fromEntries(Object.entries($defs).map(([name, def]) => [name, strict(def)])) }),
    ...(items ? { items: strict(items) } : {}),
    ...(anyOf && { anyOf: anyOf.map(strict) }),
  }
}

/** `schema` in strict form, or `undefined` when strict mode can't say it. */
export function strictSchema(schema: JsonSchema | undefined): JsonSchema | undefined {
  // The answer itself is an object, in strict mode.
  if (schema?.type !== 'object') return undefined
  try {
    return strict(schema)
  } catch (error) {
    if (error instanceof Unsupported) return undefined
    throw error
  }
}

/** An answer to a strict schema as the original took it: the `null`s strict mode put for what was left out, gone. */
export function withoutNulls(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(withoutNulls)
  if (!value || typeof value !== 'object') return value
  return Object.fromEntries(
    Object.entries(value)
      .filter(([, each]) => each !== null)
      .map(([key, each]) => [key, withoutNulls(each)]),
  )
}
