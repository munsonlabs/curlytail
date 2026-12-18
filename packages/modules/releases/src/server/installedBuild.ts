import type { BlockSpec, KitManifest } from '@curlytail/core'
import type { AskedIn, BuildsServerContract, ExtensionsServerContract, InstalledAppRead, ModuleServices } from '@curlytail/sdk/server'
import type { BuildToCheck } from '../types/index'
import { versionName } from '../versions'

export type InstalledBuild = BuildToCheck & { app: InstalledAppRead }

type Builds = BuildsServerContract<KitManifest>
type Extensions = ExtensionsServerContract<Record<string, BlockSpec>>

export const buildsIn = ({ service }: ModuleServices) => service<Builds>('builds')
export const extensionsIn = ({ service }: ModuleServices) => service<Extensions>('extensions')

// What one of a library's apps can draw as it's installed: its build's kit, and the blocks the library's extensions add.
export async function buildOf(modules: ModuleServices, context: AskedIn, library: string, app: InstalledAppRead): Promise<InstalledBuild> {
  const [kit, added] = await Promise.all([modules.service('builds')!.kitAt(app), modules.service('extensions')?.blocksOf(context, library)])
  return { app, version: versionName(app.version, app.appJson.label), kit, added }
}

// The same for the app it's edited with, unless `which`. Nothing without the builds module; `null` when it names none.
export async function installedBuild(
  modules: ModuleServices,
  context: AskedIn,
  library: string,
  which?: string,
): Promise<InstalledBuild | null | undefined> {
  const builds = modules.service('builds')
  if (!builds) return undefined
  const app = await builds.libraryApp(context, library, which)
  return app ? buildOf(modules, context, library, app) : null
}
