import type { Route, RouteAnswer } from './types/index'

interface Registered extends Route {
  answer: RouteAnswer
}

function restAfter(path: string, pathname: string): string | undefined {
  if (!path.endsWith('*')) return path === pathname ? '' : undefined
  const base = path.slice(0, -1)
  return pathname.startsWith(base) && pathname.length > base.length ? pathname.slice(base.length) : undefined
}

export function createRouter() {
  const registered: Registered[] = []
  const add = (method: string) => (path: string, answer: RouteAnswer) => void registered.push({ method, path, answer })

  function find(method: string, pathname: string) {
    for (const route of registered) {
      const rest = route.method === method ? restAfter(route.path, pathname) : undefined
      if (rest !== undefined) return { answer: route.answer, rest }
    }
  }

  return {
    get: add('GET'),
    put: add('PUT'),
    find,
    routes: (): Route[] => registered.map(({ method, path }) => ({ method, path })),
  }
}

export type Router = ReturnType<typeof createRouter>
