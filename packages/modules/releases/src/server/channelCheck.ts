import type { BuildToCheck, BuildsService, ExtensionsService, ReleaseDrawn, ReleasesRouteContext, ServerModuleContext } from '../types/index'

type Added = BuildToCheck['added']
import { versionName } from '../versions'
import { cantDraw } from './buildCheck'

interface Checked {
  note?: string
  error?: string
}

// Whether a release can go out with one of its library's apps as it's installed now: the build it was made for, or
// another that still draws it, with a note saying so. Otherwise, what to do, in a sentence.
async function appCheck(
  builds: BuildsService,
  context: ReleasesRouteContext,
  at: { library: string; number: number; added?: Added },
  drawn: ReleaseDrawn,
  which?: string,
) {
  const { library, number, added } = at
  const app = await builds.libraryApp(context, library, which)
  if (!app || drawn.build === app.version) return {}
  const installed = versionName(app.version, app.appJson.label)
  const found = cantDraw({ kit: await builds.kitAt(app), version: installed, added }, drawn)
  const there = `${app.name}'s app, at ${app.address}, has ${installed} installed`
  if (!drawn.build)
    return found ? { error: `Release ${number} can't go out: ${there}, which can't draw ${found.part}: ${found.message}. Publish again.` } : {}
  const made = versionName(drawn.build, drawn.buildLabel)
  const said = `Release ${number} was made for ${made}; ${there}`
  if (!found) return { note: `${said}, which draws it too.` }
  return { error: `${said}, which can't draw ${found.part}: ${found.message}. Install ${made} there, or publish again.` }
}

// Live is checked with every app the library names, as each shows readers what's live; Preview with the one it's
// edited with. The first error, else every note. Nothing to say without the builds module.
export async function channelCheck(
  modules: ServerModuleContext,
  context: ReleasesRouteContext,
  { library, number, channel, drawn }: { library: string; number: number; channel: string; drawn: ReleaseDrawn },
): Promise<Checked> {
  const builds = modules.service('builds') as BuildsService | undefined
  if (!builds) return {}
  const added = await (modules.service('extensions') as ExtensionsService | undefined)?.blocksOf(context, library)
  const named = channel === 'live' ? (await builds.appsOf(context, library)).apps.map((app) => app.name) : []
  const checks: Checked[] = await Promise.all(
    (named.length ? named : [undefined]).map((which) => appCheck(builds, context, { library, number, added }, drawn, which)),
  )
  const error = checks.find((check) => check.error)?.error
  if (error) return { error }
  const notes = checks.flatMap((check) => check.note ?? [])
  return notes.length ? { note: notes.join(' ') } : {}
}
