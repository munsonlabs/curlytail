import type { Auth } from '../src/index'

// An auth standing in for oidc() in a test about something else: in with `Authorization: Bearer <token>`.
export const tokenAuth = (token: string): Auth =>
  Object.assign((request: Request) => request.headers.get('authorization') === `Bearer ${token}`, { asksFor: 'Bearer realm="Curlytail studio"' })
