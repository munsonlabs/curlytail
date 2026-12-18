import { ref } from 'vue'
import type { Host } from '@curlytail/editor/host'
import { isTyping, pageHeld } from '@curlytail/pegboard'
import { ownerOf } from '@curlytail/sdk/api'
import { editedApp, trimmed, withEditedAt } from '../appList'
import type { BuildsAppService, LibraryApps } from '../types/index'
import { addressToOffer } from './offeredAddress'
import { appAt, loaded } from './appAt'
import { buildsClient } from '../buildsClient'
import { followInstalls } from './followInstalls'
import { readInstalled } from './loadApp'

const NONE: LibraryApps = { apps: [] }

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
    setAddress: (library, address) => setApps(library, withEditedAt(appsOf(library), address)),
    libraryApps: (library) => client.libraryApps(ownerOf(library)),
  }
}
