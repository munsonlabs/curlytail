import { apiPaths, channelFile, type Channel, fillPath } from '@curlytail/sdk/api'

export const MODULE_NAME = 'releases'

const API = `/api/${MODULE_NAME}`

// Each route's path as the server answers it, its parts named: written once, for the client and the route list.
export const RELEASES_PATHS = {
  installCheck: `${API}/installs/check`,
  releases: `${API}/:library`,
  channel: `${API}/:library/channels/:channel`,
  restore: `${API}/:library/:release/restore`,
  builds: `${API}/:library/builds`,
  versions: `${API}/:library/widgets/:widget/versions`,
  version: `${API}/:library/widgets/:widget/versions/:version`,
  rollback: `${API}/:library/widgets/:widget/rollback`,
} as const

export const releasePaths = {
  releases: (library: string) => fillPath(RELEASES_PATHS.releases, { library }),
  channel: (library: string, channel: Channel) => fillPath(RELEASES_PATHS.channel, { library, channel }),
  builds: (library: string) => fillPath(RELEASES_PATHS.builds, { library }),
  restore: (library: string, release: number) => fillPath(RELEASES_PATHS.restore, { library, release: String(release) }),
  versions: (library: string, widget: string) => fillPath(RELEASES_PATHS.versions, { library, widget }),
  version: (library: string, widget: string, version: number) => fillPath(RELEASES_PATHS.version, { library, widget, version: String(version) }),
  rollback: (library: string, widget: string) => fillPath(RELEASES_PATHS.rollback, { library, widget }),
  // What apps load: a channel's index, and a file a library published.
  published: (library: string, file: string) => apiPaths.published(`${library}/${file}`),
  channelIndex: (library: string, channel: Channel, webview?: string) => releasePaths.published(library, channelFile(channel, webview)),
}
