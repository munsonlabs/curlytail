import type { Access, SignedIn } from '../types/index'

/** What a request let in may do: its role and whether it's an admin, or everything where its auth gives no roles. */
export function accessOf(admitted: true | SignedIn): Access {
  const { role, admin, person: _person, ...who } = admitted === true ? {} : admitted
  return role ? { ...who, roles: true, role, admin: !!admin } : { ...who, roles: false, role: 'publisher', admin: true }
}

// Every route behind the sign-in is given its access; one asking for it with none would otherwise be let do anything.
export function accessIn(access: Access | undefined): Access {
  if (!access) throw new Error('[curlytail] Only a route behind the sign-in has access to read: this one was answered without it.')
  return access
}
