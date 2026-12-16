import { LIBRARY_ID, PART_ID } from '../api/parts'
import { ServerError } from './serverError'

export interface RouteContext {
  params: Record<string, string>
}

export interface KnowsLibraries {
  has(id: string): Promise<boolean>
}

export const libraryOf = ({ params }: RouteContext) => params.library

export async function knownLibrary(context: RouteContext & { store: KnowsLibraries }, { webviews = true } = {}): Promise<string> {
  const id = libraryOf(context) ?? ''
  const wellFormed = LIBRARY_ID.test(id) || (webviews && PART_ID.test(id))
  if (!wellFormed || !(await context.store.has(id))) throw new ServerError(`No library "${id}" here.`, 404)
  return id
}
