import { type LibrarySharing, ROLES, isRole } from '@curlytail/sdk/api'
import { isObject } from './values'

const MOST_SHARES = 500

const MOST_WHO = 254

const SAID = 'Send { access: { everyone, shares: [{ who, role }] } }: who an email, @ and a domain, a group or a client’s id.'

/** What's wrong with who a library's shared with, in a sentence: shares, a role each, and someone left to publish it. */
export function sharingProblem(sharing: unknown): string | undefined {
  if (!isObject(sharing) || !Array.isArray(sharing.shares) || (sharing.everyone !== undefined && typeof sharing.everyone !== 'boolean')) return SAID
  if (sharing.shares.length > MOST_SHARES) return `A library is shared with at most ${MOST_SHARES}: send fewer.`
  for (const share of sharing.shares) {
    if (!isObject(share) || typeof share.who !== 'string' || !share.who.trim() || share.who.length > MOST_WHO) return SAID
    if (!isRole(share.role)) return `${JSON.stringify(share.role)} isn’t a role: one of ${ROLES.join(', ')}.`
  }
  if (!sharing.everyone && !sharing.shares.some((share) => share.role === 'publisher'))
    return 'Leave it someone to publish it: a publisher, or everyone at their own role.'
}

/** Who it's shared with as kept: each name in lower case and once, at the last role it was given. */
export function keptSharing({ everyone, shares }: LibrarySharing): LibrarySharing {
  const byWho = new Map(shares.map(({ who, role }) => [who.trim().toLowerCase(), role]))
  return { ...(everyone && { everyone }), shares: [...byWho].map(([who, role]) => ({ who, role })) }
}
