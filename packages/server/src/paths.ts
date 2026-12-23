import { API_BASE, PATHS, PUBLISHED_BASE } from '@curlytail/sdk/api'

export const isPublishedPath = (path: string) => path.startsWith(`${PUBLISHED_BASE}/`)

// Where an agent connects over MCP, a library's at `/mcp/<library>`; and what says where a client signs in for a token
// this API takes (RFC 9728), for the API and for each address under it.
const isPathOrUnder = (base: string) => (path: string) => path === base || path.startsWith(`${base}/`)
const isMcpPath = isPathOrUnder(PATHS.mcp)
const isProtectedResourcePath = isPathOrUnder(PATHS.protectedResource)

// What's published, whether the server answers and where to sign in, which say nothing of what it holds.
export const isOpenPath = (path: string) => isPublishedPath(path) || path === PATHS.health || isProtectedResourcePath(path)

export const isServerPath = (path: string) =>
  path.startsWith(`${API_BASE}/`) || isPublishedPath(path) || isMcpPath(path) || isProtectedResourcePath(path)
