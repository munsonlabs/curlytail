import type { JsonSchema } from './types'

/** An answer asked for in words, where the schema can't be given as one the AI is held to: Codex's, and the Claude API's. */

/** What's asked after the request when the schema goes in words: one JSON value, matching it. */
export const schemaInWords = (schema: JsonSchema) =>
  `Answer with one JSON value and nothing else (no prose, no code fence), matching this JSON Schema:\n<schema>\n${JSON.stringify(schema)}\n</schema>`

/** The reply as JSON: the value it holds, from its first `{` or `[` to its last `}` or `]`, so a fence round it is no matter. */
export function parseReply(reply: string): unknown {
  const start = reply.search(/[[{]/)
  const end = Math.max(reply.lastIndexOf('}'), reply.lastIndexOf(']'))
  return JSON.parse(reply.slice(start, end + 1))
}
