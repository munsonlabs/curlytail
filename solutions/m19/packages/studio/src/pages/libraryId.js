/** A library's id from its name: lowercase words joined by dashes, as the server takes it. */
export const libraryId = (name) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
