import { API_BASE, PATHS, PUBLISHED_BASE } from '@curlytail/sdk/api'
import { moduleStore } from '../store/moduleStore.js'

const MODULE_NAME = /^[a-z][a-z0-9-]*$/

// The first part of each of the server's own paths under /api/: a module named for one would answer in its place.
const OWN_NAMES = new Set(Object.values(PATHS).flatMap((path) => (path.startsWith(`${API_BASE}/`) ? [path.split('/')[2]] : [])))

/** The modules as given, once each is named well: a programmer's mistake, so thrown as a sentence. */
export function checkedModules(modules) {
  const named = new Set()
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

/** What every module is handed: another module's service by its name, or nothing. */
export function moduleContext(modules) {
  const services = Object.assign({}, ...modules.map((module) => module.provides ?? {}))
  return { service: (name) => services[name] }
}

/** A router whose paths are under `base`, each answer handed the store kept to the module's own folders. */
function scopedRouter(router, base, name) {
  const scoped = (add) => (path, answer) =>
    add(`${base}${path}`, (request, context) => answer(request, { ...context, store: moduleStore(context.storage, context.store, name) }))
  return { get: scoped(router.get), post: scoped(router.post), put: scoped(router.put), delete: scoped(router.delete) }
}

/** What each module publishes, open to any app; mounted before the server's own `/published/*`, which takes the rest. */
export function mountPublished(router, modules, context) {
  for (const module of modules) module.published?.(scopedRouter(router, PUBLISHED_BASE, module.name), context)
}

/** Each module's API at `/api/<name>/`, behind the studio's lock. */
export function mountRoutes(router, modules, context) {
  for (const module of modules) module.routes?.(scopedRouter(router, `${API_BASE}/${module.name}`, module.name), context)
}
