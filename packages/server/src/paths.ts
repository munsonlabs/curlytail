import { API_BASE, PUBLISHED_BASE } from '@curlytail/sdk/api'

export const isPublishedPath = (path: string) => path.startsWith(`${PUBLISHED_BASE}/`)

export const isServerPath = (path: string) => path.startsWith(`${API_BASE}/`) || isPublishedPath(path)
