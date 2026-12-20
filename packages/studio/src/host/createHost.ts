import { computed, ref, shallowRef } from 'vue'
import type { Kit } from '@curlytail/core'
import { type Channel, FEED_PLACEHOLDER, STUDIO_PLACEHOLDER, type ListedLibrary, ownerOf, pageAt, partOf } from '@curlytail/sdk/api'
import { createClient } from '@curlytail/sdk/client'
import { createServices, moduleParts } from '@curlytail/editor'
import { type AppService, type Host, type HostApp, type KitFor, type LibraryWorkspace, type Phone, madeOnce } from '@curlytail/editor/host'
import type { HostOptions } from '../types'
import { hostAccess } from './access'
import { useBranding } from './branding'
import { libraryFonts } from './libraryFonts'
import { libraryImages } from './libraryImages'
import { libraryWorkspace } from './libraryWorkspace'
import { studioSettings } from './studioSettings'

const unwrapped = (given: HostApp | { default: HostApp }): HostApp => ('default' in given ? given.default : given)

// In place, not spread: a spread would read `kit`, which is read only as it's asked for.
function withSampleHelpers(workspace: Partial<LibraryWorkspace>): LibraryWorkspace {
  workspace.sampleKey ??= sampleId
  workspace.kitSamples ??= []
  workspace.setSamples ??= async () => {}
  return workspace as LibraryWorkspace
}

export function createHost({
  server = '',
  headers,
  session,
  modules = [],
  app: givenApp,
  name,
  mark,
  paw,
  pageUrl,
  samplesHeaders,
  router,
}: HostOptions = {}): Host {
  const client = createClient({ base: server, headers: session?.headers ?? headers, unauthorized: session && (() => void session.signInAgain()) })
  const settings = studioSettings(client, { feedUrl })
  const libraries = ref<ListedLibrary[]>([])
  const app = shallowRef<HostApp>()
  const appProblem = ref('')
  const appRead = ref(false)
  const { service, servicesWith, add } = createServices()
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
    const extensions = (service('extensions') as { forLibrary(library: string, kit: Kit): KitFor } | undefined)?.forLibrary(library, kit)
    return extensions ?? { kit: shallowRef(kit), extensionsRead: Promise.resolve() }
  }

  const { access, read: readAccess } = hostAccess(client, libraries, libraryName)

  const appService = () => service('app') as AppService | undefined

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
    const own = servicesWith<{ workspaceFor(id: string): Partial<LibraryWorkspace> | undefined }>('workspaceFor')
      .map((each) => each.workspaceFor(id))
      .find(Boolean)
    if (own) return withSampleHelpers(own)
    return once(`library:${id}:${edited.id ?? ''}`, () =>
      libraryWorkspace({ app: edited, client, library: id, kitted: kitFor(id, edited.kit), samplesHeaders }),
    )
  }

  // The page an app shows a library on: one of its apps' (`app`), else the one it's edited with; else the studio's feed.
  function previewAddress(library?: string, app?: string) {
    const chosen = library && app ? appService()?.pagesOf?.(library, app) : undefined
    const own = library ? (chosen ? chosen.preview : appOf(library)?.preview) : undefined
    return (own || settings.feedAddress())?.replaceAll(STUDIO_PLACEHOLDER, origin())
  }

  function feedFor(library: string | undefined, channel: Channel = 'live', feed?: string, app?: string) {
    // A viewer's phone shows what an editor's saved last: saving it is a change.
    if (library && access.can('editor', library)) void workspaceFor(library)?.savePreview?.()
    return pageAt(previewAddress(library, app), library, channel, feed)
  }

  function previewAppsOf(library: string) {
    const { apps = [], edit } = appService()?.appsOf?.(library) ?? {}
    return apps.length > 1 ? apps.map(({ name }) => ({ name, edited: name === (edit ?? apps[0]!.name) })) : []
  }

  function previewFeedsOf(library: string) {
    const feeds = workspaceFor(library)?.feeds?.value ?? []
    return previewAddress(library)?.includes(FEED_PLACEHOLDER) && feeds.length > 1 ? feeds.map(({ id, label, url }) => ({ id, label, url })) : []
  }

  // Asking saves nothing; `at` saves the preview's files, as the phone opens the page.
  function phoneFor(library?: string): Phone | undefined {
    const workspace = library ? workspaceFor(library) : undefined
    if (library && !workspace) return undefined
    const shown = workspace?.owner ? workspace.page?.url : pageAt(previewAddress(library), library)
    if (!shown) return undefined
    const pageIn = (app?: string) => (app && workspace?.page?.urlIn?.(app)) || workspace?.page?.url
    return {
      at: (channel = 'live', feed, app) => (workspace?.owner ? pageIn(app) : feedFor(library, channel, feed, app)),
      channels: (library && (service('releases') as { channelsOf(library: string): Record<string, unknown> } | undefined)?.channelsOf(library)) || {},
      feeds: library ? previewFeedsOf(library) : [],
      apps: library ? previewAppsOf(library) : [],
      label: workspace?.page?.label ?? 'The feed',
      icon: workspace?.page?.icon ?? 'i-lucide-smartphone',
    }
  }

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
    servicesWith,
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
