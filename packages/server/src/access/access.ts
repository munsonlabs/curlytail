import type { Access, SignedIn } from '../types/index'

/** What a request let in may do: its role and whether it's an admin, or everything where its auth gives no roles. */
export function accessOf(admitted: true | SignedIn): Access {
  const { role, admin, person: _person, ...who } = admitted === true ? {} : admitted
  return role ? { ...who, on: true, role, admin: !!admin } : { ...who, on: false, role: 'publisher', admin: true }
}
