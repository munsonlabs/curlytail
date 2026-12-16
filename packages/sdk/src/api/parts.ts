const NAME = '[a-z0-9][a-z0-9-]{0,62}'
// Never `preview`, which a channel's file is named for.
const PART = `(?!preview$)${NAME}`

export const LIBRARY_ID = new RegExp(`^${NAME}$`)

const PART_ID = new RegExp(`^(${NAME})\\.(${PART})$`)

export interface Part {
  owner: string
  part: string
}

export function partOf(id: string | undefined): Part | undefined {
  const found = PART_ID.exec(id ?? '')
  return found ? { owner: found[1], part: found[2] } : undefined
}

export const ownerOf = (id: string) => partOf(id)?.owner ?? id

// What a webview's page draws by name: a widget, by its id, or one of its library's layouts (`{ layout: id }`).
export type WebviewPartName = string | { layout: string }

export const isLayoutPart = (part: unknown): part is { layout: string } =>
  typeof part === 'object' && part !== null && typeof (part as { layout?: unknown }).layout === 'string'
