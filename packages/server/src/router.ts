import type { Role } from '@curlytail/sdk/api'
import { isPublishedPath } from './paths'
import type { Route, RouteAnswer } from './types/index'

interface Registered extends Route {
  answer: RouteAnswer
}

interface Matched {
  rest: string
  params: Record<string, string>
}

function decoded(part: string): string | undefined {
  try {
    return decodeURIComponent(part) || undefined
  } catch {
    return undefined
  }
}

// `:name` takes one part of the path, a `*` at its end everything after.
function match(path: string, pathname: string): Matched | undefined {
  const wanted = path.split('/')
  const given = pathname.split('/')
  const params: Record<string, string> = {}
  for (const [at, part] of wanted.entries()) {
    if (part === '*' && at === wanted.length - 1) {
      const rest = given.slice(at).join('/')
      return rest ? { rest, params } : undefined
    }
    if (given[at] === undefined) return undefined
    if (part.startsWith(':')) {
      const value = decoded(given[at])
      if (value === undefined) return undefined
      params[part.slice(1)] = value
    } else if (part !== given[at]) return undefined
  }
  return wanted.length === given.length ? { rest: '', params } : undefined
}

// What's published is open; behind the lock, reading needs a viewer and changing an editor, unless a route says more.
const leastFor = (method: string, path: string): Role | undefined => (isPublishedPath(path) ? undefined : method === 'GET' ? 'viewer' : 'editor')

export function createRouter() {
  const registered: Registered[] = []
  const add = (method: string) => (path: string, answer: RouteAnswer, role?: Role) =>
    void registered.push({ method, path, answer, role: role ?? leastFor(method, path) })

  // The first registered that matches answers, so a path of its own goes before one with a part to fill in there.
  function find(method: string, pathname: string) {
    for (const route of registered) {
      const matched = route.method === method ? match(route.path, pathname) : undefined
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
