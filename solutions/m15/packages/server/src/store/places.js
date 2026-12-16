/** Every library: its id, its name and when it was made. */
export const LIBRARIES_FILE = 'libraries.json'

/** A library is a folder, so moving it is moving the folder, whatever is kept in it. */
export const libraryFolder = (id) => `libraries/${id}`

export const libraryFile = (id, name) => `${libraryFolder(id)}/${name}`

/** What apps load of a library: what the studio publishes, and its uploads. */
export const publishedFolder = (id) => `published/${id}`

export const publishedFile = (id, path) => `${publishedFolder(id)}/${path}`
