import { sameToken } from './sameToken.js'
import { settingIn } from './setting.js'

/** The password in an `Authorization: Basic` header, `user:password` in base64; the user's name is never checked. */
export function passwordIn(header) {
  const [scheme, encoded] = (header ?? '').split(' ')
  if (scheme?.toLowerCase() !== 'basic' || !encoded) return ''
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)))
    return decoded.slice(decoded.indexOf(':') + 1)
  } catch {
    return ''
  }
}

/**
 * The password lock: one shared `password` (or read from the request's `env`), sent by the browser's own login box.
 * None set lets nobody in. Refused, it asks for `Basic`, so the browser shows its box.
 */
export function basicAuth(password) {
  const signedIn = async (request, env) => {
    const expected = settingIn(password, env)
    return !!expected && sameToken(passwordIn(request.headers.get('authorization')), expected)
  }
  return Object.assign(signedIn, { asksFor: 'Basic realm="Curlytail studio", charset="UTF-8"' })
}
