// A build asked of a studio that can't run a model (one in a Worker) handed to the Curlytail AI the request names
// (`ai: { url, token }`), which builds on a machine with Claude Code and saves back to the studio. Only `fetch`.
import { isRecord } from '@curlytail/core/definitions'
import { isPrivateHost } from '@curlytail/sdk/addresses'

// The studio's paths for a build, each with the Curlytail AI's own it's handed to.
export const BUILD_ROUTES: Record<string, string> = { '/api/ai/build': '/api/build', '/api/ai/build/status': '/api/build/status' }

export const BUILD_PATHS = Object.keys(BUILD_ROUTES)

const answer = (status: number, fields: object) => Response.json(fields, { status })

// The studio's server sends it the caller's login, so only to a public http(s) address, as the AI's tunnel is.
const isPublicAddress = (address: string) => {
  const url = URL.parse(address)
  return !!url && (url.protocol === 'https:' || url.protocol === 'http:') && !isPrivateHost(url.hostname)
}

// Hands `request` to the AI it names, as from this studio (its origin), with the AI's token, and the caller's login for
// the AI to save with: so a build saves as whoever asked for it. Answers what the AI answers, or why it couldn't.
export async function forwardBuild(request: Request): Promise<Response> {
  const { pathname, origin } = new URL(request.url)
  // Its routes send it only their own paths, each a POST.
  const aiPath = BUILD_ROUTES[pathname]!
  const body: unknown = await request.json().catch(() => undefined)
  if (!isRecord(body)) return answer(400, { error: 'Send JSON.' })
  const { ai, ...asked } = body
  if (!isRecord(ai) || typeof ai.url !== 'string' || !URL.canParse(ai.url) || typeof ai.token !== 'string')
    return answer(400, { error: 'Say which AI builds it: "ai": { "url", "token" }, as the Curlytail AI printed them.' })
  if (!isPublicAddress(ai.url)) return answer(400, { error: `${ai.url} isn't a public address: name the AI's tunnel, as it printed it.` })
  const login = request.headers.get('authorization')
  const sent = aiPath === '/api/build' && login ? { ...asked, login } : asked
  try {
    const answered = await fetch(`${ai.url.replace(/\/+$/, '')}${aiPath}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${ai.token}`, origin, 'content-type': 'application/json' },
      body: JSON.stringify(sent),
      // A redirect could lead it, and the login, to a private address.
      redirect: 'error',
    })
    return new Response(answered.body, {
      status: answered.status,
      headers: { 'content-type': answered.headers.get('content-type') ?? 'application/json' },
    })
  } catch {
    return answer(502, { error: `The AI at ${ai.url} isn't reachable: is the Curlytail AI running there, and its tunnel?` })
  }
}
