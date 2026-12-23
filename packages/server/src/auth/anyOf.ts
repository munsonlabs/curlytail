import type { Auth } from '../types/index'

export function anyOf(...auths: Auth[]): Auth {
  const either: Auth = async (request, env) => {
    for (const auth of auths) {
      const admitted = await auth(request, env)
      if (admitted) return admitted
    }
    return false
  }
  either.asksFor = auths.find((auth) => auth.asksFor)?.asksFor
  either.signInAt = (env) => auths.map((auth) => auth.signInAt?.(env)).find(Boolean)
  return either
}
