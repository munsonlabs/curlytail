import type { Auth } from '../types/index'

export function anyOf(...auths: Auth[]): Auth {
  const either: Auth = async (request, env) => {
    for (const auth of auths) if (await auth(request, env)) return true
    return false
  }
  either.asksFor = auths.find((auth) => auth.asksFor)?.asksFor
  return either
}
