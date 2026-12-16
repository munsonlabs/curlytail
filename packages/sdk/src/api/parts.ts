const NAME = '[a-z0-9][a-z0-9-]{0,62}'

export const LIBRARY_ID = new RegExp(`^${NAME}$`)

// Never `preview`, which a channel's file is named for.
export const PART_NAME = new RegExp(`^(?!preview$)${NAME}$`)

export const PART_ID = new RegExp(`^(${NAME})\\.((?!preview$)${NAME})$`)

export interface Part {
  owner: string
  part: string
}

export function partOf(id: string | undefined): Part | undefined {
  const found = PART_ID.exec(id ?? '')
  return found ? { owner: found[1], part: found[2] } : undefined
}

export const ownerOf = (id: string) => partOf(id)?.owner ?? id
