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

export function createRouter() {
  const registered: Registered[] = []
  const add = (method: string) => (path: string, answer: RouteAnswer) => void registered.push({ method, path, answer })

  // The first registered that matches answers, so a path of its own goes before one with a part to fill in there.
  function find(method: string, pathname: string) {
    for (const route of registered) {
      const matched = route.method === method ? match(route.path, pathname) : undefined
      if (matched) return { answer: route.answer, ...matched }
    }
  }

  return {
    get: add('GET'),
    post: add('POST'),
    put: add('PUT'),
    delete: add('DELETE'),
    find,
    routes: (): Route[] => registered.map(({ method, path }) => ({ method, path })),
  }
}

export type Router = ReturnType<typeof createRouter>
