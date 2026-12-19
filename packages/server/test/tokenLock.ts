import type { Auth } from '../src/index'

// A lock standing in for oidc() in a test about something else: in with `Authorization: Bearer <token>`.
export const tokenLock = (token: string): Auth =>
  Object.assign((request: Request) => request.headers.get('authorization') === `Bearer ${token}`, { asksFor: 'Bearer realm="Curlytail studio"' })
