export const isPublishedPath = (path) => path.startsWith('/published/')

/** The paths the server answers: its API, and what's published. Any other is the host's. */
export const isServerPath = (path) => path.startsWith('/api/') || isPublishedPath(path)
