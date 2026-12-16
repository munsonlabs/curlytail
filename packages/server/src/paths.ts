export const API_BASE = '/api/'
export const PUBLISHED_BASE = '/published/'

export const isPublishedPath = (path: string) => path.startsWith(PUBLISHED_BASE)

export const isServerPath = (path: string) => path.startsWith(API_BASE) || isPublishedPath(path)
