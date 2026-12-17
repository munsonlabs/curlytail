import { ref, shallowRef } from 'vue'
import { createClient } from '@curlytail/sdk/client'
import { createServices, moduleParts } from '@curlytail/editor'
import { madeOnce } from '@curlytail/editor/host'

const unwrapped = (given) => ('default' in given ? given.default : given)

/**
 * The studio's context for every page and every module's part: the server's client and its libraries, the app built
 * in, read once, each module's services by name and its parts by place, and `go`. Each module's `provides` is added
 * before any module's `setup` runs, so a setup can reach a service whatever the modules' order.
 */
export function createHost({ server = '', headers, modules = [], app: givenApp, router } = {}) {
  const client = createClient({ base: server, headers })
  const libraries = ref([])
  // Shallow: a kit's blocks are components, which must never be made reactive.
  const app = shallowRef()
  const appProblem = ref('')
  const { service, servicesWith, add } = createServices()
  const once = madeOnce()

  const refreshLibraries = async () => (libraries.value = await client.libraries())

  async function loadApp() {
    try {
      if (givenApp) app.value = unwrapped(await (typeof givenApp === 'function' ? givenApp() : givenApp))
    } catch (error) {
      appProblem.value = error.message
    }
  }

  const host = {
    modules,
    client,
    libraries,
    refreshLibraries,
    app,
    appProblem,
    readApp: () => once('app', loadApp),
    service,
    servicesWith,
    partsAt: moduleParts(modules),
    go: async (to) => void (await router?.push(to)),
  }
  for (const module of modules) add(module.provides?.(host))
  for (const module of modules) module.setup?.(host)
  return host
}
