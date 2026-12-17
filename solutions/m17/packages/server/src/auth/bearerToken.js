import { sameToken } from './sameToken.js'
import { settingIn } from './setting.js'

/**
 * A lock wanting `Authorization: Bearer <token>`: `token` itself, or read from the request's `env`. None set lets
 * nobody in. Refused, it asks for a token (`asksFor`), so the handler answers 401.
 */
export function bearerToken(token) {
  const signedIn = async (request, env) => {
    const expected = settingIn(token, env)
    return !!expected && sameToken(request.headers.get('authorization') ?? '', `Bearer ${expected}`)
  }
  return Object.assign(signedIn, { asksFor: 'Bearer realm="Curlytail studio"' })
}
