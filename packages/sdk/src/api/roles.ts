// Each can do what the one before it can, and more.
export const ROLES = ['viewer', 'editor', 'publisher'] as const

export type Role = (typeof ROLES)[number]

export const isRole = (value: unknown): value is Role => ROLES.includes(value as Role)

export const roleAtLeast = (role: Role | undefined, least: Role): boolean => !!role && ROLES.indexOf(role) >= ROLES.indexOf(least)

export function highestRole(roles: readonly (Role | undefined)[]): Role | undefined {
  return roles.reduce<Role | undefined>((highest, role) => (role && !roleAtLeast(highest, role) ? role : highest), undefined)
}

const A_ROLE: Record<Role, string> = { viewer: 'a viewer', editor: 'an editor', publisher: 'a publisher' }

const WHO_CAN: Record<Role, string> = {
  viewer: 'Anyone it’s shared with can look',
  editor: 'Only an editor or a publisher can do this',
  publisher: 'Only a publisher can do this',
}

/** Why something is refused or off: who can do it, and, when it's known, what the person is (`of News`, in a library). */
export function roleRefusal(least: Role, role?: Role, where = ''): string {
  return role ? `${WHO_CAN[least]}: you’re ${A_ROLE[role]}${where && ` ${where}`}.` : `${WHO_CAN[least]}.`
}
