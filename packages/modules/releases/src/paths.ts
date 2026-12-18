import { apiPaths, channelFile, type Channel } from '@curlytail/sdk/api'

export const MODULE_NAME = 'releases'

const API = `/api/${MODULE_NAME}`

const part = encodeURIComponent

export const releasePaths = {
  releases: (library: string) => `${API}/${part(library)}`,
  channel: (library: string, channel: Channel) => `${releasePaths.releases(library)}/channels/${part(channel)}`,
  builds: (library: string) => `${releasePaths.releases(library)}/builds`,
  restore: (library: string, release: number) => `${releasePaths.releases(library)}/${release}/restore`,
  versions: (library: string, widget: string) => `${releasePaths.releases(library)}/widgets/${part(widget)}/versions`,
  version: (library: string, widget: string, version: number) => `${releasePaths.versions(library, widget)}/${version}`,
  rollback: (library: string, widget: string) => `${releasePaths.releases(library)}/widgets/${part(widget)}/rollback`,
  // What apps load: a channel's index, and a file a library published.
  published: (library: string, file: string) => apiPaths.published(`${library}/${file}`),
  channelIndex: (library: string, channel: Channel) => releasePaths.published(library, channelFile(channel)),
}
