/** A library's notes through the studio's own requests, so they're sent as every other request is. */
export function notesService(host) {
  const at = (library) => `/api/notes/${encodeURIComponent(library)}`
  return {
    of: async (library) => (await host.client.requests.api('GET', at(library))).text,
    save: async (library, text) => (await host.client.requests.api('PUT', at(library), { text })).text,
  }
}
