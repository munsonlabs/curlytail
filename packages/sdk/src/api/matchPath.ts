export interface PathMatch {
  params: Record<string, string>
  rest: string
}

function decoded(part: string): string | undefined {
  try {
    return decodeURIComponent(part) || undefined
  } catch {
    return undefined
  }
}

// `:name` takes one part of the path, a `*` at its end everything after (at least something).
export function matchPath(pattern: string, path: string): PathMatch | undefined {
  const wanted = pattern.split('/')
  const given = path.split('/')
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
