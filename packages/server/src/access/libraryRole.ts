import { type LibrarySharing, type Role, highestRole } from '@curlytail/sdk/api'
import type { Store } from '../store/index'
import type { Access } from '../types/index'
import { names } from './who'

/** Who a library never shared, as one made before roles, is shared with: nobody, so only the admins see it. */
export const UNSHARED: LibrarySharing = { shares: [] }

/**
 * A request's role in a library, the highest its access gives them (everyone's, at their role across the studio, or a
 * share naming them); nothing for one not shared with them. An admin, or anyone where roles are off, publishes every one.
 */
export function roleIn(kept: LibrarySharing | undefined, access: Access): Role | undefined {
  if (!access.roles || access.admin) return 'publisher'
  const { everyone, shares } = kept ?? UNSHARED
  return highestRole([everyone ? access.role : undefined, ...shares.filter((share) => names(share.who, access)).map((share) => share.role)])
}

/** Who made a library, as its first share names them: their email, else a script's client. */
export const sharedFirstWith = ({ email, client }: Access): string | undefined => email ?? client

/** Where there are roles, those of `libraries` shared with the request, each with its role in it; else every one as it is. */
export async function sharedOnly<Each extends { id: string }>(
  libraries: Each[],
  sharingOf: (id: string) => Promise<LibrarySharing | undefined>,
  access: Access,
): Promise<(Each & { role?: Role })[]> {
  if (!access.roles) return libraries
  const roles = await Promise.all(libraries.map(async (library) => roleIn(await sharingOf(library.id), access)))
  return libraries.flatMap((library, at) => (roles[at] ? [{ ...library, role: roles[at] }] : []))
}

/** The libraries a request may see, each with its role in it where there are roles: `/api/libraries`, and modules' `sharing`. */
export const librariesSeen = async (store: Store, access: Access) => sharedOnly(await store.listed(), store.sharing, access)
