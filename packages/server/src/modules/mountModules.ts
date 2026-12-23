import { API_BASE, PATHS, PUBLISHED_BASE, type Role } from '@curlytail/sdk/api'
import type { ModuleServices, ServerServices } from '@curlytail/sdk/server'
import type { Router } from '../router'
import { moduleStore, sameRequestStore } from '../store/moduleStore'
import type { ModuleRouteAnswer, ModuleRouter, ServerModule } from '../types/index'
import { SHARING, sharing } from './sharing'

const MODULE_NAME = /^[a-z][a-z0-9-]*$/

// The first part of each of the server's own paths under /api/: a module named for one would answer in its place.
const OWN_NAMES = new Set(Object.values(PATHS).flatMap((path) => (path.startsWith(`${API_BASE}/`) ? [path.split('/')[2]] : [])))

export function checkedModules(modules: readonly ServerModule[]): readonly ServerModule[] {
  const named = new Set<string>()
  for (const module of modules) {
    const name = module?.name
    if (typeof name !== 'string' || !MODULE_NAME.test(name))
      throw new Error(`[curlytail] A server module's name is lowercase letters, digits and dashes: ${JSON.stringify(name)} isn't one.`)
    if (OWN_NAMES.has(name)) throw new Error(`[curlytail] The server answers /api/${name}/ itself: name the module something else.`)
    if (named.has(name)) throw new Error(`[curlytail] Two server modules are named “${name}”.`)
    named.add(name)
  }
  return modules
}

function provided({ name, provides }: ServerModule, services: ModuleServices): Partial<ServerServices> {
  const given = typeof provides === 'function' ? provides(({ store }) => sameRequestStore(store, name), services) : (provides ?? {})
  if (SHARING in given) throw new Error(`[curlytail] The server offers the "${SHARING}" service itself: "${name}" can't provide one.`)
  return given
}

export function moduleServices(modules: readonly ServerModule[]): ModuleServices {
  const byName: Partial<ServerServices> = { [SHARING]: sharing }
  const services: ModuleServices = { service: (name) => byName[name] }
  for (const module of modules) Object.assign(byName, provided(module, services))
  return services
}

function scopedRouter(router: Router, base: string, name: string): ModuleRouter {
  const scoped = (add: Router['get']) => (path: string, answer: ModuleRouteAnswer, role?: Role) =>
    add(
      `${base}${path}`,
      (request, context) => answer(request, { ...context, store: moduleStore(context.storage, context.store, name, context.access) }),
      role,
    )
  return { get: scoped(router.get), post: scoped(router.post), put: scoped(router.put), delete: scoped(router.delete) }
}

// Before the server's own: its `/published/*` answers anything under it that comes after.
export function mountPublished(router: Router, modules: readonly ServerModule[], services: ModuleServices) {
  for (const module of modules) module.published?.(scopedRouter(router, PUBLISHED_BASE, module.name), services)
}

export function mountRoutes(router: Router, modules: readonly ServerModule[], services: ModuleServices) {
  for (const module of modules) module.routes?.(scopedRouter(router, `${API_BASE}/${module.name}`, module.name), services)
}
