import { type Ref, ref } from 'vue'
import { type ListedLibrary, type Role, type SignedInAs, ownerOf, roleAtLeast, roleRefusal } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import type { HostAccess } from '@curlytail/editor/host'

// Until the server says, and from one without roles, everyone may do everything, as before there were roles.
const EVERYTHING: SignedInAs = { role: 'publisher', admin: true, roles: false }

/**
 * What the person signed in may do, as the server says (`me`, read once with the libraries): in a library, the role the
 * list of them gives it, else their role across the studio.
 */
export function hostAccess(client: Client, libraries: Ref<ListedLibrary[]>, libraryName: (id: string) => string) {
  const me = ref<SignedInAs>(EVERYTHING)
  let reading: Promise<void> | undefined
  const read = () =>
    (reading ??= client.me().then(
      (said) => void (me.value = said),
      () => undefined,
    ))

  const ownRole = (library?: string) => (library ? libraries.value.find((each) => each.id === ownerOf(library))?.role : undefined)
  const roleIn = (library?: string) => ownRole(library) ?? me.value.role
  const can = (role: Role, library?: string) => roleAtLeast(roleIn(library), role)

  function whyNot(role: Role, library?: string): string | undefined {
    if (can(role, library)) return undefined
    return roleRefusal(role, roleIn(library), library && ownRole(library) ? `of ${libraryName(ownerOf(library))}` : '')
  }

  const access: HostAccess = { me, can, whyNot }
  return { access, read }
}
