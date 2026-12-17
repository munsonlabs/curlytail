import { API_BASE, PUBLISHED_BASE } from '@curlytail/sdk/api'

export const isPublishedPath = (path) => path.startsWith(`${PUBLISHED_BASE}/`)

/** The paths the server answers: its API, and what's published. Any other is the host's. */
export const isServerPath = (path) => path.startsWith(`${API_BASE}/`) || isPublishedPath(path)
