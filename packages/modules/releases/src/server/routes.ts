import { type ModuleServices, bodyOf, knownLibrary, ServerError } from '@curlytail/sdk/server'
import type { ChannelName, PublishBody, ReleasesContext, ReleasesRouter, ReleasesRouteContext } from '../types/index'
import { versionName } from '../versions'
import { releaseProblem } from './buildCheck'
import { channelCheck } from './channelCheck'
import { CHANNELS, deploying } from './deploying'
import { describedReleases } from './described'
import { installCheck } from './installCheck'
import { type InstalledBuild, installedBuild } from './installedBuild'
import { installedBuilds } from './installedBuilds'
import { drawnBy, publishProblem } from './publication'
import { puttingBack } from './puttingBack'
import { releaseReading } from './releaseReading'
import { releaseStore } from './releases'

// A release goes out for the app as it's installed, with only what that build can draw. A page opened before another
// build was installed says which it opened with, and is refused, so it can't release for the old one.
// A library naming no app can't be released for one it doesn't name.
async function checkedBuild(modules: ModuleServices, context: ReleasesContext, library: string, body: PublishBody) {
  const build = await installedBuild(modules, context, library)
  if (build === null) throw new ServerError(`${library} names no app: say where its app is installed, on its Settings.`, 409)
  if (!build) return undefined
  if (body.build && body.build !== build.app.version)
    throw new ServerError(
      `${build.app.name}'s app, at ${build.app.address}, has ${build.version} installed, not the ${versionName(body.build)} this page opened with: reload to publish with it.`,
      409,
    )
  const problem = releaseProblem(build, drawnBy(body)) ?? (await webviewsProblem(modules, build, body))
  if (problem) throw new ServerError(problem, 409)
  return build
}

// Readers' pages load the extensions a release names, so it names only the library's kept copies, never another address,
// and none goes out while one is a dev link, which readers couldn't load.
async function checkExtensions(modules: ModuleServices, context: ReleasesContext, library: string, { publication, webviews = {} }: PublishBody) {
  const extensions = modules.service('extensions')
  const devLink = await extensions?.devLink(context, library)
  if (devLink) throw new ServerError(`${devLink.name} is a dev link: add its build’s zip in its place before publishing.`, 409)
  const named = [publication, ...Object.values(webviews).map((webview) => webview.publication)].flatMap(({ index }) => index.extensions ?? [])
  if (!named.length) return
  const kept = (await extensions?.keptPaths(context, library)) ?? []
  const stray = named.find((path) => !kept.includes(path))
  if (stray) throw new ServerError(`${stray} isn't one of ${library}'s kept extensions: a release names only those, extensions/<id>/.`)
}

// Each webview's parts against what that build's page of it can draw (`webviews/<id>/kit.json`), as the page draws them.
async function webviewsProblem(modules: ModuleServices, build: InstalledBuild, { webviews = {} }: PublishBody): Promise<string | undefined> {
  const builds = modules.service('builds')!
  for (const [webview, sent] of Object.entries(webviews)) {
    const kit = await builds.kitAt(build.app, webview)
    const problem = releaseProblem({ kit, version: build.version, added: build.added }, drawnBy(sent))
    if (problem) return problem.replace(/^The app /, `The ${webview} webview `)
  }
  return undefined
}

function wholeNumber(value: unknown, what: string): number {
  const number = Number(value)
  if (!Number.isInteger(number) || number < 1) throw new ServerError(`${what} is a number from 1 up.`)
  return number
}

const known = (context: ReleasesRouteContext) => knownLibrary(context, { webviews: false })

/** A release of what's sent, checked against the app installed, kept; what the route and the `releases` service publish. */
export async function publishSent(modules: ModuleServices, context: ReleasesContext, library: string, body: unknown) {
  const problem = publishProblem(body)
  if (problem) throw new ServerError(problem)
  const sent = body as PublishBody
  await checkExtensions(modules, context, library, sent)
  const build = await checkedBuild(modules, context, library, sent)
  const made = build && { build: build.app.version, buildLabel: build.app.appJson.label }
  const publish = context.store.oneAtATime(releaseStore(context.store).publish)
  return publish(library, { note: sent.note, publication: sent.publication, layouts: sent.layouts, webviews: sent.webviews, ...made })
}

/** A release put on a channel, checked again as the app installed may have changed since it was published. */
export async function deployTo(modules: ModuleServices, context: ReleasesContext, library: string, channel: ChannelName, number: number) {
  const releases = releasesIn(context.store)
  const drawn = await releases.releaseOf(library, number)
  const { error, note } = await channelCheck(modules, context, { library, number, channel, drawn })
  if (error) throw new ServerError(error, 409)
  await context.store.oneAtATime(releases.deploy)(library, channel, number)
  return { channels: await releases.channels(library), ...(note && { note }) }
}

function releasesIn(store: ReleasesRouteContext['store']) {
  const own = releaseStore(store)
  return { ...own, ...deploying(store), ...releaseReading(store), ...puttingBack(store, own.releases) }
}

export function releasesRoutes(router: ReleasesRouter, modules: ModuleServices) {
  // Reads and changes nothing, so a deploy's check needs only to look.
  router.post('/installs/check', async (request, context) => Response.json(await installCheck(modules, context, await bodyOf(request))), 'viewer')

  router.get('/:library', async (_request, context) => {
    const library = await known(context)
    const releases = releasesIn(context.store)
    return Response.json({
      releases: describedReleases(await releases.releases(library)),
      channels: await releases.channels(library),
      deployments: await releases.deployments(library),
    })
  })

  router.post(
    '/:library',
    async (request, context) => {
      const library = await known(context)
      const release = await publishSent(modules, context, library, await bodyOf(request))
      return Response.json({ release }, { status: 201 })
    },
    'publisher',
  )

  // Checked again as it goes, as the app installed may have changed since it was published.
  router.post(
    '/:library/channels/:channel',
    async (request, context) => {
      const library = await known(context)
      const channel = context.params.channel as ChannelName
      if (!CHANNELS.includes(channel)) throw new ServerError(`No channel "${channel}": there's ${CHANNELS.join(' and ')}.`, 404)
      const number = wholeNumber(((await bodyOf(request)) as { release?: unknown }).release, 'The release')
      return Response.json(await deployTo(modules, context, library, channel, number))
    },
    'publisher',
  )

  // Its extensions too, where the module's there to keep them: a release names the very copies it went out with.
  router.post('/:library/:release/restore', async (_request, context) => {
    const library = await known(context)
    const extensions = modules.service('extensions')
    const restoreExtensions = extensions && ((kept: string[]) => extensions.restoreList(context, library, kept))
    const restored = await releasesIn(context.store).restore(library, wholeNumber(context.params.release, 'The release'), restoreExtensions)
    return Response.json({ ...restored, revisions: await context.store.revisions(library) })
  })

  router.get('/:library/builds', async (_request, context) =>
    Response.json({ builds: await installedBuilds(modules, context, await known(context)) }),
  )

  router.get('/:library/widgets/:widget/versions', async (_request, context) => {
    const library = await known(context)
    const releases = releasesIn(context.store)
    const live = (await releases.channels(library)).live?.release
    return Response.json({ versions: await releases.versionsOf(library, context.params.widget!, live) })
  })

  router.get('/:library/widgets/:widget/versions/:version', async (_request, context) => {
    const library = await known(context)
    const number = wholeNumber(context.params.version, 'The version')
    return Response.json(await releasesIn(context.store).version(library, context.params.widget!, number))
  })

  router.post('/:library/widgets/:widget/rollback', async (request, context) => {
    const library = await known(context)
    const number = wholeNumber(((await bodyOf(request)) as { version?: unknown }).version, 'The version')
    const widgets = await releasesIn(context.store).rollback(library, context.params.widget!, number)
    return Response.json({ widgets, revisions: await context.store.revisions(library) })
  })
}
