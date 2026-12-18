import type { BuiltApp } from '@curlytail/core'
import type { AskedIn, ModuleServices } from '@curlytail/sdk/server'
import { kitWithAdded } from './buildCheck'
import { buildsIn, installedBuild } from './installedBuild'

// What the build installed at each of a library's apps can draw, with the blocks its extensions add. An app whose
// install can't be read, or that lists no kit, is left out: its Settings say why.
export async function installedBuilds(modules: ModuleServices, context: AskedIn, library: string): Promise<BuiltApp[]> {
  const builds = buildsIn(modules)
  if (!builds) return []
  const { apps } = await builds.appsOf(context, library)
  const read = await Promise.all(
    apps.map(async ({ name }): Promise<BuiltApp[]> => {
      const build = await installedBuild(modules, context, library, name).catch(() => undefined)
      const manifest = build && kitWithAdded(build)
      return manifest ? [{ name: `${name} ${build.version}`, manifest }] : []
    }),
  )
  return read.flat()
}
