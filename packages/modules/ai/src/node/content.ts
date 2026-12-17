import type { Content, ImageBlock, JsonSchema } from '@munsonlabs/ghostwriter'
import type { Shot } from '@munsonlabs/sitereader'
import type { Ask } from './models'

// A picture as a model takes one: base64, and what kind it is.
export interface Picture {
  mediaType: string
  data: string
}

const imageBlock = (image: Picture | Shot): ImageBlock => ({
  type: 'image',
  source: { type: 'base64', media_type: image.mediaType, data: image.data },
})

// The request's sections as one text, after its pictures when there are any.
export function userContent(sections: string[], images: readonly (Picture | undefined)[] = []): Content {
  return [...images.filter((image) => image !== undefined).map(imageBlock), { type: 'text', text: sections.join('\n\n') }]
}

// What was wrong with the last try, said after it, for the next.
export const problemsSaid = (problems: readonly string[]) => problems.map((problem) => `- ${problem}`).join('\n')

// An answer: the schema's `$defs` at its root, and a `note` beside whatever else it holds.
export function createAnswerSchema(
  { $defs, ...schema }: JsonSchema,
  properties: (schema: JsonSchema) => Record<string, JsonSchema>,
  note: string,
): JsonSchema {
  const fields = properties(schema)
  return { type: 'object', properties: { ...fields, note: { type: 'string', description: note } }, required: [...Object.keys(fields), 'note'], $defs }
}

// Asks with the kit first in the instructions, so a model's cache keeps it from one request to the next.
export const askWithKit = (ask: Ask, { system, kit, ...rest }: Parameters<Ask>[0] & { kit: unknown }, signal?: AbortSignal) =>
  ask({ ...rest, system: `${system}\n\n<kit>\n${JSON.stringify(kit)}\n</kit>` }, signal)
