/** What's left of `pathname` after a route's `path`: '' when it's the same, the rest when `path` ends in `*`, else undefined. */
function restAfter(path, pathname) {
  if (!path.endsWith('*')) return path === pathname ? '' : undefined
  const base = path.slice(0, -1)
  return pathname.startsWith(base) && pathname.length > base.length ? pathname.slice(base.length) : undefined
}

/** Routes by method and path, in the order they're added: `get`, `put`, `find` the one a request is for, and `routes()`. */
export function createRouter() {
  const registered = []
  const add = (method) => (path, answer) => void registered.push({ method, path, answer })

  function find(method, pathname) {
    for (const route of registered) {
      const rest = route.method === method ? restAfter(route.path, pathname) : undefined
      if (rest !== undefined) return { answer: route.answer, rest }
    }
  }

  return { get: add('GET'), put: add('PUT'), find, routes: () => registered.map(({ method, path }) => ({ method, path })) }
}
