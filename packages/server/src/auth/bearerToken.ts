import type { Auth } from '../types/index'
import { sameToken } from './sameToken'
import { type Setting, settingIn } from './setting'

export function bearerToken(token: Setting): Auth {
  const signedIn: Auth = async (request, env) => {
    const expected = settingIn(token, env)
    return !!expected && sameToken(request.headers.get('authorization') ?? '', `Bearer ${expected}`)
  }
  return Object.assign(signedIn, { asksFor: 'Bearer realm="Curlytail studio"' })
}
