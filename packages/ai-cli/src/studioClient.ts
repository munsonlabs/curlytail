import type { BuildStudio, ToolsStudio } from '@curlytail/ai/node'
import { type NodeApp, buildsClient, editedApp, withEditedAt } from '@curlytail/builds/node'
import type { Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { extensionsClient } from '@curlytail/extensions/client'
import { releasesClient } from '@curlytail/releases/client'
import { type SentHeaders, createClient } from '@curlytail/sdk/client'
import { type AppWebview, webviewParts } from '@curlytail/webviews/client'

// A studio as a build with no page open reads it and saves to it: the server's client, with the builds, extensions,
// releases and webviews modules' beside it, as the studio's page has them. `app` is the library's, loaded. An agent
// keeps images in it too, each at its whole address, as the studio's page has them.
export function buildStudio({ base, headers }: { base: string; headers: SentHeaders }, app?: NodeApp): BuildStudio & Pick<ToolsStudio, 'addImage'> {
  const client = createClient({ base, headers })
  const builds = buildsClient(client)
  const extensions = extensionsClient(client)
  const releases = releasesClient(client, { kit: () => app!.kit, build: () => app?.version, extensions: extensions.keptPaths })

  async function publish(library: string, note: string) {
    const [widgets, vars, icons, layouts] = await Promise.all([
      client.drafts(library) as Promise<Definition[]>,
      client.theme(library) as Promise<TokenValues>,
      client.icons(library) as Promise<IconSet>,
      client.layouts(library) as Promise<LayoutDefinition[] | null>,
    ])
    const webviews = await webviewParts(client, library, app?.webviews as AppWebview[] | undefined)
    if (webviews.problem !== undefined) return { problem: webviews.problem }
    const release = await releases.publish(library, { widgets, note, layouts, vars, icons, webviews: webviews.parts })
    await releases.deploy(library, 'preview', release.number)
    return { number: release.number }
  }

  return {
    libraries: client.libraries,
    createLibrary: client.createLibrary,
    drafts: client.drafts,
    saveDrafts: client.saveDrafts,
    layouts: client.layouts,
    saveLayouts: client.saveLayouts,
    theme: client.theme as BuildStudio['theme'],
    saveTheme: client.saveTheme,
    samples: client.samples as BuildStudio['samples'],
    saveSamples: client.saveSamples,
    appAddress: async (library) => editedApp(await builds.libraryApps(library))?.address,
    setAppAddress: async (library, address) => builds.setLibraryApps(library, withEditedAt(await builds.libraryApps(library), address)),
    extensionBlocks: async (library) =>
      Object.assign({}, ...(await extensions.extensions(library)).map((extension) => (extension.dev === undefined ? (extension.blocks ?? {}) : {}))),
    publish,
    makeLive: (library, release) => releases.deploy(library, 'live', release),
    addImage: async (library, image) =>
      (await client.addImage(library, image)).map((kept) => ({ ...kept, url: `${base.replace(/\/+$/, '')}${kept.url}` })),
  }
}
