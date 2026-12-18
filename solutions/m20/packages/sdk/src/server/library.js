import { LIBRARY_ID } from '../api/parts.js'
import { ServerError } from './serverError.js'

/** The library a route is about, from its path's `:library`, once the store has it; else a 404 naming it. */
export async function knownLibrary({ params, store }) {
  const id = params.library ?? ''
  if (!LIBRARY_ID.test(id) || !(await store.has(id))) throw new ServerError(`No library "${id}" here.`, 404)
  return id
}
