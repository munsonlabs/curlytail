import type { BuiltApp } from '@curlytail/core'
import type { BuildsService, ExtensionsService, ReleasesRouteContext, ServerModuleContext } from '../types/index'
import { versionName } from '../versions'

// What the build installed at each of a library's apps can draw, with the blocks its extensions add. An app whose
// install can't be read, or that lists no kit, is left out: its Settings say why.
export async function installedBuilds(modules: ServerModuleContext, context: ReleasesRouteContext, library: string): Promise<BuiltApp[]> {
  const builds = modules.service('builds') as BuildsService | undefined
  if (!builds) return []
  const added = await (modules.service('extensions') as ExtensionsService | undefined)?.blocksOf(context, library)
  const { apps } = await builds.appsOf(context, library)
  const read = await Promise.all(
    apps.map(async ({ name }): Promise<BuiltApp[]> => {
      const app = await builds.libraryApp(context, library, name).catch(() => undefined)
      const kit = app && (await builds.kitAt(app).catch(() => undefined))
      if (!kit) return []
      return [
        { name: `${name} ${versionName(app.version, app.appJson.label)}`, manifest: added ? { ...kit, blocks: { ...kit.blocks, ...added } } : kit },
      ]
    }),
  )
  return read.flat()
}
