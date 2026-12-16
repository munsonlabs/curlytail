import type { Auth } from '../types/index'
import { sameToken } from './sameToken'
import { type Setting, settingIn } from './setting'

// The browser's own login box sends `user:password`; only the password is checked.
export function passwordIn(header: string | null): string {
  const [scheme, encoded] = (header ?? '').split(' ')
  if (scheme?.toLowerCase() !== 'basic' || !encoded) return ''
  try {
    const decoded = new TextDecoder().decode(Uint8Array.from(atob(encoded), (char) => char.charCodeAt(0)))
    return decoded.slice(decoded.indexOf(':') + 1)
  } catch {
    return ''
  }
}

export function basicAuth(password: Setting): Auth {
  const signedIn: Auth = async (request, env) => {
    const expected = settingIn(password, env)
    return !!expected && sameToken(passwordIn(request.headers.get('authorization')), expected)
  }
  return Object.assign(signedIn, { asksFor: 'Basic realm="Curlytail studio", charset="UTF-8"' })
}
