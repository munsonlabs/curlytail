import { type Role, matchPath } from '@curlytail/sdk/api'
import { isOpenPath } from './paths'
import type { Route, RouteAnswer } from './types/index'

interface Registered extends Route {
  answer: RouteAnswer
}

// What's published and the health check are open; behind the sign-in, reading needs a viewer and changing an editor,
// unless a route says more.
const leastFor = (method: string, path: string): Role | undefined => (isOpenPath(path) ? undefined : method === 'GET' ? 'viewer' : 'editor')

export function createRouter() {
  const registered: Registered[] = []
  const add = (method: string) => (path: string, answer: RouteAnswer, role?: Role) =>
    void registered.push({ method, path, answer, role: role ?? leastFor(method, path) })

  // The first registered that matches answers, so a path of its own goes before one with a part to fill in there.
  function find(method: string, pathname: string) {
    for (const route of registered) {
      const matched = route.method === method ? matchPath(route.path, pathname) : undefined
      if (matched) return { answer: route.answer, role: route.role, ...matched }
    }
  }

  return {
    get: add('GET'),
    post: add('POST'),
    put: add('PUT'),
    delete: add('DELETE'),
    find,
    routes: (): Route[] => registered.map(({ method, path, role }) => ({ method, path, ...(role && { role }) })),
  }
}

export type Router = ReturnType<typeof createRouter>
