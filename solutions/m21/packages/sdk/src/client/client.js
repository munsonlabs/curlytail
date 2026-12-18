import { FORMATS, upgradeDefinition } from '@curlytail/core/editing'
import { apiPaths } from '../api/api.js'
import { createRequests } from './requests.js'
import { createRevisions } from './revisions.js'

// Saved before a format step, a widget is brought up as it's read, so the studio edits and saves it current.
const currentDrafts = (widgets) =>
  Array.isArray(widgets) ? widgets.map((widget) => upgradeDefinition(widget, { to: FORMATS.definition.write }).definition) : widgets

/**
 * The studio's server as plain functions: `createClient({ base, headers })`, every path the server registers. Its
 * `requests` are for a module's own client, so a module's requests are sent as these are.
 */
export function createClient({ base = '', headers = {} } = {}) {
  const requests = createRequests({ base, headers })
  const { api } = requests
  const { read, save, sawAll } = createRevisions({ api })

  return {
    requests,
    libraries: async () => (await api('GET', apiPaths.libraries())).libraries,
    createLibrary: async (id, name) => (await api('POST', apiPaths.libraries(), { id, name })).library,
    removeLibrary: (library) => api('DELETE', apiPaths.library(library)),
    trash: async () => (await api('GET', apiPaths.trash())).libraries,
    restoreLibrary: async (library) => (await api('POST', apiPaths.restoreLibrary(library))).library,

    drafts: async (library) => currentDrafts((await read(library, 'drafts', apiPaths.drafts(library))).widgets),
    saveDrafts: (library, widgets) => save(library, 'drafts', apiPaths.drafts(library), { widgets }),
    layouts: async (library) => (await read(library, 'layouts', apiPaths.layouts(library))).layouts,
    saveLayouts: (library, layouts) => save(library, 'layouts', apiPaths.layouts(library), { layouts }),
    theme: async (library) => (await read(library, 'theme', apiPaths.theme(library))).vars,
    saveTheme: (library, vars) => save(library, 'theme', apiPaths.theme(library), { vars }),

    history: async (library) => (await api('GET', apiPaths.history(library))).history,
    historyEntry: async (library, entry) => (await api('GET', apiPaths.historyEntry(library, entry))).snapshot,
    async restoreHistory(library, entry) {
      const answer = await api('POST', apiPaths.restoreHistory(library, entry))
      sawAll(library, answer)
      return { ...answer, drafts: currentDrafts(answer.drafts) }
    },

    images: async (library) => (await api('GET', apiPaths.images(library))).images,
    addImage: async (library, image) => (await api('POST', apiPaths.images(library), image)).images,
  }
}
