import { API_BASE, PATHS, PUBLISHED_BASE } from '@curlytail/sdk/api'

export const isPublishedPath = (path: string) => path.startsWith(`${PUBLISHED_BASE}/`)

// What's published, and whether the server answers, which says nothing of what it holds, for a host's checks.
export const isOpenPath = (path: string) => isPublishedPath(path) || path === PATHS.health

export const isServerPath = (path: string) => path.startsWith(`${API_BASE}/`) || isPublishedPath(path)
