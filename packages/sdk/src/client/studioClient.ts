import { apiPaths } from '../api/api'
import type { Library, LibrarySummary, ListedLibrary, SignedInAs, TrashedLibrary } from '../types/index'
import type { Requests } from './requests'

// The studio's own, not one library's: who's signed in, its libraries and its settings.
export const studioClient = ({ api }: Pick<Requests, 'api'>) => ({
  me: () => api<SignedInAs>('GET', apiPaths.me()),
  libraries: async () => (await api<{ libraries: ListedLibrary[] }>('GET', apiPaths.libraries())).libraries,
  librarySummaries: async () => (await api<{ libraries: LibrarySummary[] }>('GET', apiPaths.librarySummaries())).libraries,
  createLibrary: async (id: string, name?: string) => (await api<{ library: Library }>('POST', apiPaths.libraries(), { id, name })).library,
  // Kept in the trash for 30 days, from which restoreLibrary brings it back.
  removeLibrary: (library: string) => api<{ removed: string }>('DELETE', apiPaths.library(library)),
  trash: async () => (await api<{ libraries: TrashedLibrary[] }>('GET', apiPaths.trash())).libraries,
  restoreLibrary: async (library: string) => (await api<{ library: Library }>('POST', apiPaths.restoreLibrary(library))).library,
  settings: async () => (await api<{ settings: Record<string, unknown> }>('GET', apiPaths.settings())).settings,
  saveSettings: async (settings: Record<string, unknown>) =>
    (await api<{ settings: Record<string, unknown> }>('PUT', apiPaths.settings(), { settings })).settings,
})
