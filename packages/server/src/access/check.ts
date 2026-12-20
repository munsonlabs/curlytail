import { type Role, roleAtLeast, roleRefusal } from '@curlytail/sdk/api'
import { ServerError } from '@curlytail/sdk/server'
import type { RouteContext } from '../types/index'

/** Refuses, 403 in a sentence, a request whose role is under the least its route needs. */
export async function checkRole(least: Role | undefined, { access }: RouteContext): Promise<void> {
  if (!least || !access) return
  if (!roleAtLeast(access.role, least)) throw new ServerError(roleRefusal(least, access.role), 403)
}
