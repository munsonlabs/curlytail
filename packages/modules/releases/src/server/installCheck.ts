import type { KitManifest } from '@curlytail/core'
import { isRecord } from '@curlytail/core/definitions'
import { ServerError } from '@curlytail/sdk/server'
import type { ModuleServices } from '@curlytail/sdk/server'
import type { InstallChecked, InstallCheckFound, ReleasesRouteContext } from '../types/index'
import { versionName } from '../versions'
import { releaseProblem } from './buildCheck'
import { CHANNELS, deploying } from './deploying'
import { buildsIn, extensionsIn } from './installedBuild'
import { releaseReading } from './releaseReading'

interface InstallSent {
  address?: string
  app?: string
  version: string
  label?: string
  kit: KitManifest
}

function installSent(body: unknown): InstallSent {
  const { address, app, version, label, kit } = isRecord(body) ? body : {}
  if (typeof address !== 'string' && typeof app !== 'string')
    throw new ServerError("Say which libraries: the install's address, or its app's id (app) for every library running it.")
  if (typeof version !== 'string' || !isRecord(kit) || !isRecord(kit.blocks))
    throw new ServerError("Send the build's version and its kit, studio/kit.json: { version, kit }.")
  const text = (value: unknown) => (typeof value === 'string' ? value : undefined)
  return { address: text(address), app: text(app), version, label: text(label), kit: kit as unknown as KitManifest }
}

// Before a build is installed: whether every library running it still draws what's live and in preview with it.
export async function installCheck(modules: ModuleServices, context: ReleasesRouteContext, body: unknown): Promise<InstallChecked> {
  const builds = buildsIn(modules)
  if (!builds) throw new ServerError('This studio has no builds module: there are no apps to check an install against.', 404)
  const { address, app, version, label, kit } = installSent(body)
  const extensions = extensionsIn(modules)
  const { libraries, unread } = await builds.running(context, address !== undefined ? { address } : { app })
  const { channels } = deploying(context.store)
  const { releaseOf } = releaseReading(context.store)
  const checked: InstallCheckFound[] = []
  for (const library of libraries) {
    const build = { kit, version: versionName(version, label), added: await extensions?.blocksOf(context, library) }
    const pointed = await channels(library)
    for (const channel of CHANNELS) {
      const release = pointed[channel]?.release
      if (!release) continue
      const problem = releaseProblem(build, await releaseOf(library, release))
      checked.push({ library, channel, release, ...(problem && { problem: `${library}'s ${channel} release ${release}: ${problem}` }) })
    }
  }
  return { checked, problems: checked.filter((found) => found.problem), unread }
}
