// Who a request is, as the admins' list or a library's share names them.
export interface Who {
  email?: string
  groups?: string[]
  client?: string
}

/** Whether `said` names `who`: an email, `@` and a domain, else a group of theirs or a script's client id. */
export function names(said: string, { email, groups = [], client }: Who): boolean {
  const item = said.trim().toLowerCase()
  if (!item) return false
  if (item.startsWith('@')) return !!email && email.endsWith(item)
  if (item.includes('@')) return item === email
  return groups.includes(item) || item === client
}
