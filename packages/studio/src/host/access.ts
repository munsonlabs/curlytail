import { type Ref, ref } from 'vue'
import { type ListedLibrary, type Role, type RouteGroup, type SignedInAs, ownerOf, roleAtLeast, roleRefusal, routeFor } from '@curlytail/sdk/api'
import type { Client } from '@curlytail/sdk/client'
import type { HostAccess } from '@curlytail/editor/host'

// Until the server says, and from one without roles, everyone may do everything, as before there were roles.
const EVERYTHING: SignedInAs = { role: 'publisher', admin: true, roles: false }

interface AccessOptions {
  libraries: Ref<ListedLibrary[]>
  libraryName: (id: string) => string
  // The server's routes and each module's, each with the least role it needs.
  routes: readonly RouteGroup[]
}

/**
 * What the person signed in may do, as the server says (`me`, read once with the libraries): in a library, the role the
 * list of them gives it, else their role across the studio.
 */
export function hostAccess(client: Client, { libraries, libraryName, routes }: AccessOptions) {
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

  // Nothing for an open route, which anyone may call.
  function leastFor(route: string): Role | undefined {
    const found = routeFor(routes, route)
    if (!found) throw new Error(`[curlytail] No route “${route}” is in the server’s routes or a module’s: name it as SERVER_ROUTES does.`)
    return found.role
  }
  const canCall = (route: string, library?: string) => {
    const least = leastFor(route)
    return !least || can(least, library)
  }
  const whyNotCall = (route: string, library?: string) => {
    const least = leastFor(route)
    return least && whyNot(least, library)
  }

  const access: HostAccess = { me, can, whyNot, canCall, whyNotCall }
  return { access, read }
}
