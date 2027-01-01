import { computed, ref, shallowRef } from 'vue'
import type { Kit } from '@curlytail/core'
import { type ListedLibrary, SERVER_ROUTES, ownerOf, partOf } from '@curlytail/sdk/api'
import { createClient } from '@curlytail/sdk/client'
import { type Host, type HostApp, type KitFor, type LibraryWorkspace, type ServiceOf, type StudioServices, madeOnce } from '@curlytail/editor/host'
import type { HostOptions } from '../types'
import { hostAccess } from './access'
import { useBranding } from './branding'
import { libraryFonts } from './libraryFonts'
import { libraryImages } from './libraryImages'
import { sampleId, typeOfSample } from './librarySamples'
import { libraryWorkspace } from './libraryWorkspace'
import { moduleParts } from './moduleParts'
import { libraryPhone } from './phone'
import { studioSettings } from './studioSettings'

const unwrapped = (given: HostApp | { default: HostApp }): HostApp => ('default' in given ? given.default : given)

// In place, not spread: a spread would read `kit`, which is read only as it's asked for.
function withSampleHelpers(workspace: Partial<LibraryWorkspace>): LibraryWorkspace {
  workspace.sampleKey ??= sampleId
  workspace.sampleType ??= typeOfSample
  workspace.kitSamples ??= []
  workspace.setSamples ??= async () => {}
  return workspace as LibraryWorkspace
}

export function createHost({
  server = '',
  headers,
  session,
  unauthorized,
  modules = [],
  app: givenApp,
  name,
  mark,
  paw,
  pageUrl,
  samplesHeaders,
  router,
}: HostOptions = {}): Host {
  const client = createClient({
    base: server,
    headers: session?.headers ?? headers,
    unauthorized: unauthorized ?? (session && (() => void session.signInAgain())),
  })
  const settings = studioSettings(client, { pageUrl })
  const libraries = ref<ListedLibrary[]>([])
  const app = shallowRef<HostApp>()
  const appProblem = ref('')
  const appRead = ref(false)
  const services: Partial<StudioServices> = {}
  const service: ServiceOf = (name) => services[name]
  const once = madeOnce()

  const origin = () => server || globalThis.location?.origin || ''

  // Who's signed in is read with the libraries the first time, so a page knows what they may do as it draws.
  let reading: Promise<ListedLibrary[]> | undefined
  async function readLibraries() {
    const [list] = await Promise.all([client.libraries(), readAccess()])
    libraries.value = list
    return list
  }
  function refreshLibraries() {
    reading ??= readLibraries().finally(() => (reading = undefined))
    return reading
  }

  // A library that's part of another (a webview's) is named for both: `News · Story page`.
  function libraryName(id: string): string {
    const own = libraries.value.find((library) => library.id === id)?.name
    if (own) return own
    const part = partOf(id)
    const title = part && workspaceFor(id)?.title
    return part && title ? `${libraryName(part.owner)} · ${title}` : id
  }

  function kitFor(library: string, kit: Kit): KitFor {
    const own = modules.find((module) => module.kitFor)?.kitFor?.(host, library, kit)
    return own ?? { kit: shallowRef(kit), extensionsRead: Promise.resolve() }
  }

  const routes = [...SERVER_ROUTES, ...modules.flatMap((module) => module.routes ?? [])]
  const { access, read: readAccess } = hostAccess(client, { libraries, libraryName, routes })

  const appService = () => service('app')

  async function loadApp() {
    const loadGiven = async () => {
      if (givenApp) app.value = unwrapped(await (typeof givenApp === 'function' ? givenApp() : givenApp))
    }
    try {
      await Promise.all([appService()?.load(), loadGiven()])
    } catch (error) {
      appProblem.value = (error as Error).message
    } finally {
      appRead.value = true
    }
  }
  const readApp = () => once('app', loadApp)

  // Its own, where a module gives it one (null while it loads), else the one built in.
  function appOf(library?: string): HostApp | undefined {
    const own = library ? appService()?.appOf(library) : undefined
    return own === undefined ? app.value : (own ?? undefined)
  }
  const ownAppWaiting = (library: string) => appService()?.appOf(library) === null && !appService()?.problemOf(library)
  const appWaiting = (library?: string) => !appRead.value || (!!library && ownAppWaiting(library))
  const appProblemOf = (library?: string) => (library && appService()?.problemOf(library)) || appProblem.value

  function workspaceFor(id: string): LibraryWorkspace | undefined {
    const edited = appOf(id)
    if (!edited) return undefined
    const own = modules.map((module) => module.workspaceFor?.(host, id)).find(Boolean)
    if (own) return withSampleHelpers(own)
    return once(`library:${id}:${edited.id ?? ''}`, () =>
      libraryWorkspace({ app: edited, client, library: id, kitted: kitFor(id, edited.kit), samplesHeaders }),
    )
  }

  const { pageFor, phoneFor } = libraryPhone({
    access,
    settings,
    origin,
    appService,
    appOf,
    workspaceFor,
    channelsOf: (library) => modules.find((module) => module.channelsOf)?.channelsOf?.(host, library),
  })

  function openLibrary() {
    const library = router?.currentRoute.value.params.library
    return typeof library === 'string' && library ? ownerOf(library) : undefined
  }

  const host: Host = {
    modules,
    client,
    access,
    libraries,
    refreshLibraries,
    libraryName,
    origin,
    app,
    appOf,
    appWaiting,
    appProblemOf,
    readApp,
    kitFor,
    workspaceFor,
    settings,
    service,
    // The open library's app brands the studio where its settings don't: the one built in, on the studio's own pages.
    branding: useBranding(
      settings.values,
      computed(() => appOf(openLibrary())),
      { name, mark, paw },
      {
        settingsRead: settings.read,
        appSettled: computed(() => !appWaiting(openLibrary())),
      },
    ),
    fonts: libraryFonts(client, { origin }),
    images: libraryImages(client, { origin }),
    pageFor,
    phoneFor,
    ...moduleParts(modules),
    go: async (to) => {
      await router?.push(to)
    },
    openLibrary,
    pluginsFor: (context) => modules.flatMap((module) => module.plugin?.(context) ?? []),
  }
  for (const module of modules) Object.assign(services, module.provides?.(host))
  for (const module of modules) module.setup?.(host)
  return host
}
