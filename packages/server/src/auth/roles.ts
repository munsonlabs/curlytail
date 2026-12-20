import { ROLES, highestRole } from '@curlytail/sdk/api'
import { type Who, names } from '../access/who'
import type { Settings, SignedIn } from '../types/index'
import { type ListSetting, listIn } from './listSetting'
import { type Setting, settingIn } from './setting'

export interface OidcRoles {
  // A claim holding a role, or several: viewer, editor, publisher or admin.
  claim?: Setting
  // Who's an admin whatever their token says: emails, `@` and a domain, groups and clients' ids.
  admins?: ListSetting
}

const ADMIN = 'admin'

// A claim's strings, lowercased, whether it holds one or a list.
export const claimedList = (claims: Record<string, unknown>, claim: string): string[] =>
  [claims[claim]]
    .flat()
    .filter((each): each is string => typeof each === 'string')
    .map((each) => each.toLowerCase())

/**
 * A role across the studio for who a token is, and whether they're an admin, who can do everything: nothing while
 * neither the claim nor the admins are set, as everyone is a publisher then. With either, an admin is one the list
 * names or the claim says; anyone else has the highest role the claim gives, a viewer when it gives none.
 */
export function rolesFor(roles: OidcRoles, who: Who, claims: Record<string, unknown>, env: Settings): Pick<SignedIn, 'role' | 'admin'> {
  const claim = settingIn(roles.claim ?? '', env)
  const admins = listIn(roles.admins, env)
  if (!claim && !admins.length) return {}
  const claimed = claim ? claimedList(claims, claim) : []
  const admin = admins.some((said) => names(said, who)) || claimed.includes(ADMIN)
  return { role: admin ? 'publisher' : (highestRole(ROLES.filter((each) => claimed.includes(each))) ?? 'viewer'), admin }
}
