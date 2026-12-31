import { type Channel, FEED_PLACEHOLDER, PATHS, STUDIO_PLACEHOLDER, pageAt } from '@curlytail/sdk/api'
import type { AppContract, HostAccess, HostApp, LibraryWorkspace, Phone, StudioSettings } from '@curlytail/editor/host'

// What the phone reads of the host.
interface PhoneFrom {
  access: HostAccess
  settings: StudioSettings
  origin(): string
  appService(): AppContract | undefined
  appOf(library?: string): HostApp | undefined
  workspaceFor(library: string): LibraryWorkspace | undefined
  channelsOf(library: string): Partial<Record<Channel, boolean>> | undefined
}

// The app's page on a library (`pageFor`), and the phone the header shows it on (`phoneFor`).
export function libraryPhone({ access, settings, origin, appService, appOf, workspaceFor, channelsOf }: PhoneFrom) {
  // The page an app shows a library on: one of its apps' (`app`), else the one it's edited with; else the studio's own page.
  function appPageAddress(library?: string, app?: string) {
    const chosen = library && app ? appService()?.pagesOf(library, app) : undefined
    const own = library ? (chosen ? chosen.preview : appOf(library)?.preview) : undefined
    return (own || settings.pageAddress())?.replaceAll(STUDIO_PLACEHOLDER, origin())
  }

  // The files a page of the library's reads, saved as it's opened. A viewer's phone shows what an editor's saved last:
  // saving it is a change.
  function savePreview(library: string) {
    if (access.canCall(`PUT ${PATHS.preview}`, library)) void workspaceFor(library)?.savePreview?.()
  }

  function pageFor(library: string | undefined, channel: Channel = 'live', feed?: string, app?: string) {
    if (library) savePreview(library)
    return pageAt(appPageAddress(library, app), library, channel, feed)
  }

  function appsOf(library: string) {
    const { apps = [], edit } = appService()?.appsOf(library) ?? {}
    return apps.length > 1 ? apps.map(({ name }) => ({ name, edited: name === (edit ?? apps[0]!.name) })) : []
  }

  function feedsOf(library: string) {
    const feeds = workspaceFor(library)?.feeds?.value ?? []
    return appPageAddress(library)?.includes(FEED_PLACEHOLDER) && feeds.length > 1 ? feeds.map(({ id, label, url }) => ({ id, label, url })) : []
  }

  // Asking saves nothing; `at` saves the preview's files, as the phone opens the page.
  function phoneFor(library?: string): Phone | undefined {
    const workspace = library ? workspaceFor(library) : undefined
    if (library && !workspace) return undefined
    const shown = workspace?.owner ? workspace.page?.url : pageAt(appPageAddress(library), library)
    if (!shown) return undefined
    // A webview's page may read its library's files too, as the app's page does.
    const pageIn = (owner: string, app?: string) => {
      savePreview(owner)
      return (app && workspace?.page?.urlIn?.(app)) || workspace?.page?.url
    }
    return {
      at: (channel = 'live', feed, app) => (workspace?.owner ? pageIn(workspace.owner, app) : pageFor(library, channel, feed, app)),
      channels: (library && channelsOf(library)) || {},
      feeds: library ? feedsOf(library) : [],
      apps: library ? appsOf(library) : [],
      label: workspace?.page?.label ?? 'The app',
      icon: workspace?.page?.icon ?? 'i-lucide-smartphone',
    }
  }

  return { pageFor, phoneFor }
}
