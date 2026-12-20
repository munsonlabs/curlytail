import type { LibrarySharing, Share } from '@curlytail/sdk/api'

export const ROLE_ITEMS = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'publisher', label: 'Publisher' },
]

const named = (who: string) => who.trim().toLowerCase()

/** The access with `share` in it: in place of one naming the same, else at the end. */
export function withShare(access: LibrarySharing, share: Share): LibrarySharing {
  const who = named(share.who)
  const there = access.shares.some((each) => each.who === who)
  const shares = there
    ? access.shares.map((each) => (each.who === who ? { who, role: share.role } : each))
    : [...access.shares, { who, role: share.role }]
  return { ...access, shares }
}

export const withoutShare = (access: LibrarySharing, who: string): LibrarySharing => ({
  ...access,
  shares: access.shares.filter((each) => each.who !== named(who)),
})
