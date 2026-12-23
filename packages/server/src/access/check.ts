import { LIBRARY_ID, type Role, ownerOf, partOf, roleAtLeast, roleRefusal } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { Access, RouteContext } from '../types/index'
import { accessIn } from './access'
import { roleIn } from './libraryRole'

interface Where {
  role?: Role
  name: string
  // A library not shared with them is answered as one that isn't there.
  missing: string
}

// The library a route's path names, there or in the trash, and the request's role in it; nothing for a path naming none.
// A path naming what can't be a library is refused, so a route reading it as it was sent never reaches past one.
async function libraryNamed({ params, store }: RouteContext, access: Access): Promise<Where | undefined> {
  const named = params.library
  if (!named) return undefined
  if (!LIBRARY_ID.test(named) && !partOf(named)) throw new ServerError(`No library "${named}" here.`, 404)
  const id = ownerOf(named)
  const library = (await store.libraries()).find((each) => each.id === id)
  if (library) return { role: roleIn(await store.sharing(id), access), name: library.name, missing: `No library "${named}" here.` }
  const trashed = await store.trashedSharing(id)
  if (trashed) return { role: roleIn(trashed.sharing, access), name: trashed.library.name, missing: `No library "${id}" in the trash.` }
  return undefined
}

/**
 * Refuses a request whose role is under the least its route needs, 403 in a sentence: in the library its path names, its
 * role there (a 404 for one not shared with it, as if it weren't there), else its role across the studio.
 */
export async function checkRole(least: Role | undefined, context: RouteContext): Promise<void> {
  if (!least) return
  const access = accessIn(context.access)
  if (!access.roles || (access.admin && least === 'viewer')) return
  const where = await libraryNamed(context, access)
  if (where && !where.role) throw new ServerError(where.missing, 404)
  const role = where ? where.role : access.role
  if (!roleAtLeast(role, least)) throw new ServerError(roleRefusal(least, role, where && `of ${where.name}`), 403)
}

/** A request's role where it is: in the library its path names, else across the studio; a publisher where roles are off. */
export async function roleHere(context: RouteContext): Promise<Role | undefined> {
  const access = accessIn(context.access)
  if (!access.roles || access.admin) return 'publisher'
  const where = await libraryNamed(context, access)
  return where ? where.role : access.role
}
