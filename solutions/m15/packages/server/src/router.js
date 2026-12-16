function decoded(part) {
  try {
    return decodeURIComponent(part) || undefined
  } catch {
    return undefined
  }
}

// `:name` takes one part of the path, a `*` at its end everything after: `{ rest, params }`, or undefined.
function match(path, pathname) {
  const wanted = path.split('/')
  const given = pathname.split('/')
  const params = {}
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

/**
 * Routes by method and path, in the order they're added, the first that matches answering: so a path of its own goes
 * before one with a part to fill in there. `routes()` lists them.
 */
export function createRouter() {
  const registered = []
  const add = (method) => (path, answer) => void registered.push({ method, path, answer })

  function find(method, pathname) {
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
    routes: () => registered.map(({ method, path }) => ({ method, path })),
  }
}
