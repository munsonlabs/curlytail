import { LIBRARY_ID, partOf } from '../api/parts'
import { ServerError } from './serverError'

export async function knownLibrary(
  context: { params: Record<string, string>; store: { has(id: string): Promise<boolean> } },
  { webviews = true } = {},
): Promise<string> {
  const id = context.params.library ?? ''
  const wellFormed = LIBRARY_ID.test(id) || (webviews && !!partOf(id))
  if (!wellFormed || !(await context.store.has(id))) throw new ServerError(`No library "${id}" here.`, 404)
  return id
}
