import { ref, shallowReactive } from 'vue'
import type { Host } from '@curlytail/editor/host'
import { isTyping, pageHeld } from '@curlytail/pegboard'
import { ownerOf } from '@curlytail/sdk/api'
import { editedApp, trimmed, withEditedAt } from '../appList'
import type { BuildsAppService, InstalledPages, LibraryApps } from '../types/index'
import { addressToOffer } from './offeredAddress'
import { appAt, loaded } from './appAt'
import { buildsClient } from '../buildsClient'
import { followInstalls } from './followInstalls'
import { installedPages, readInstalled } from './loadApp'

const NONE: LibraryApps = { apps: [] }

// Its own parts read all of it, where the map types it only as far as other modules may rely on it.
export const appServiceOf = (host: Pick<Host, 'service'>) => host.service('app') as BuildsAppService

export function appService(host: Host, { followInstalls: following = false } = {}): BuildsAppService {
  const client = buildsClient(host.client)
  const libraries = ref<Record<string, LibraryApps>>({})
  const suggested = ref('')

  async function readLibraries() {
    const answer = await client.everyLibrary().catch(() => undefined)
    libraries.value = answer?.apps ?? {}
    suggested.value = answer?.suggested ?? ''
  }

  const appsOf = (library: string) => libraries.value[ownerOf(library)] ?? NONE
  const addressOf = (library: string) => editedApp(appsOf(library))?.address

  // Null while it loads or when it didn't; undefined when the library names no app.
  function appOf(library: string) {
    const address = addressOf(library)
    if (!address) return undefined
    void appAt(address)
    const read = loaded.get(address)
    return read?.problem === undefined ? (read?.app ?? null) : null
  }

  // Each app's pages, by its address, once its app.json is read (null when it can't be): nothing else of an app the
  // library isn't edited with is loaded.
  const pages = shallowReactive(new Map<string, InstalledPages | null>())
  function pagesOf(library: string, name: string) {
    const address = appsOf(library).apps.find((app) => app.name === name)?.address
    if (!address) return null
    if (!pages.has(address)) {
      pages.set(address, null)
      void readInstalled(address).then((read) => pages.set(address, read.problem === undefined ? installedPages(read.appJson, address) : null))
    }
    return pages.get(address)
  }

  async function setApps(library: string, apps: LibraryApps) {
    const answer = await client.setLibraryApps(ownerOf(library), apps)
    await readLibraries()
    return answer
  }

  function follow() {
    followInstalls({
      loaded: () => [...loaded].map(([address, read]) => ({ address, version: read.problem === undefined ? read.app.version : undefined })),
      versionAt: async (address) => {
        const read = await readInstalled(address)
        return read.problem === undefined ? read.appJson.version : undefined
      },
      canReload: () => !pageHeld.value && !isTyping({ target: document.activeElement }) && !document.querySelector('[role="dialog"]'),
      reload: () => location.reload(),
    })
  }

  return {
    following,
    async load() {
      await readLibraries()
      if (following) follow()
    },
    appsOf,
    addressOf,
    appOf,
    problemOf: (library) => {
      const address = addressOf(library)
      return address ? loaded.get(address)?.problem : undefined
    },
    problemAt: (address) => loaded.get(trimmed(address))?.problem,
    appAt: async (address, options) => {
      const read = await appAt(address, options)
      return read.problem === undefined ? read.app : undefined
    },
    offeredAddress: () =>
      addressToOffer(
        suggested.value,
        Object.values(libraries.value).map((apps) => editedApp(apps)?.address),
      ),
    setApps,
    // From the apps read now, not those read as the studio opened, which are none when they couldn't be read.
    setAddress: async (library, address) => setApps(library, withEditedAt(await client.libraryApps(ownerOf(library)), address)),
    libraryApps: (library) => client.libraryApps(ownerOf(library)),
    pagesOf,
  }
}
