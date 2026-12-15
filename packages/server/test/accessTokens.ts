import { vi } from 'vite-plus/test'

export const TEAM = 'team.cloudflareaccess.com'
export const AUDIENCE = 'the-studio-aud'

const algorithm = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }

const base64Url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
const part = (value) => base64Url(new TextEncoder().encode(JSON.stringify(value)))
const inAnHour = () => Math.floor(Date.now() / 1000) + 3600

/**
 * Signing keys standing in for an Access team's, `TEAM`'s certs answered with them, and `token(claims)`: one as Access
 * signs it for `AUDIENCE`, its claims laid over the right ones. `otherKeys` sign a token Access never would.
 */
export async function fakeAccess() {
  const accessKeys = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify'])
  const otherKeys = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify'])
  const publicKey = { ...(await crypto.subtle.exportKey('jwk', accessKeys.publicKey)), kid: 'access-key' }
  vi.stubGlobal('fetch', async (url) =>
    String(url) === `https://${TEAM}/cdn-cgi/access/certs` ? Response.json({ keys: [publicKey] }) : new Response('', { status: 404 }),
  )

  async function token(claims = {}, keys = accessKeys) {
    const signed = `${part({ alg: 'RS256', kid: 'access-key' })}.${part({ iss: `https://${TEAM}`, aud: [AUDIENCE], exp: inAnHour(), email: 'editor@example.com', ...claims })}`
    const signature = await crypto.subtle.sign(algorithm, keys.privateKey, new TextEncoder().encode(signed))
    return `${signed}.${base64Url(signature)}`
  }
  return { token, otherKeys }
}
