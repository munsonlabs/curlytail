import { bodyOf, knownLibrary, ServerError } from '@curlytail/sdk/server'
import type {
  BuildsService,
  BuildToCheck,
  ChannelName,
  ExtensionsService,
  InstalledApp,
  PublishBody,
  ReleasesRouter,
  ReleasesRouteContext,
  ServerModuleContext,
} from '../types/index'
import { versionName } from '../versions'
import { releaseProblem } from './buildCheck'
import { channelCheck } from './channelCheck'
import { CHANNELS, deploying } from './deploying'
import { describedReleases } from './described'
import { installCheck } from './installCheck'
import { installedBuilds } from './installedBuilds'
import { drawnBy, publishProblem } from './publication'
import { puttingBack } from './puttingBack'
import { releaseReading } from './releaseReading'
import { releaseStore } from './releases'

type Build = BuildToCheck & { app: InstalledApp }

// Nothing without the builds module; `null` for a library naming no app, as it can't be released for one it doesn't name.
async function buildFor({ service }: ServerModuleContext, context: ReleasesRouteContext, library: string): Promise<Build | null | undefined> {
  const builds = service('builds') as BuildsService | undefined
  if (!builds) return undefined
  const app = await builds.libraryApp(context, library)
  if (!app) return null
  const added = await (service('extensions') as ExtensionsService | undefined)?.blocksOf(context, library)
  return { app, version: versionName(app.version, app.appJson.label), kit: await builds.kitAt(app), added }
}

// A release goes out for the app as it's installed, with only what that build can draw. A page opened before another
// build was installed says which it opened with, and is refused, so it can't release for the old one.
async function checkedBuild(modules: ServerModuleContext, context: ReleasesRouteContext, library: string, body: PublishBody) {
  const extensions = modules.service('extensions') as ExtensionsService | undefined
  const devLink = await extensions?.devLink(context, library)
  if (devLink) throw new ServerError(`${devLink.name} is a dev link: add its build’s zip in its place before publishing.`, 409)
  const build = await buildFor(modules, context, library)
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

// Each webview's parts against what that build's page of it can draw (`webviews/<id>/kit.json`), as the page draws them.
async function webviewsProblem({ service }: ServerModuleContext, build: Build, { webviews = {} }: PublishBody): Promise<string | undefined> {
  const builds = service('builds') as BuildsService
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

function releasesIn(store: ReleasesRouteContext['store']) {
  const own = releaseStore(store)
  return { ...own, ...deploying(store), ...releaseReading(store), ...puttingBack(store, own.releases) }
}

export function releasesRoutes(router: ReleasesRouter, modules: ServerModuleContext) {
  router.post('/installs/check', async (request, context) => Response.json(await installCheck(modules, context, await bodyOf(request))))

  router.get('/:library', async (_request, context) => {
    const library = await known(context)
    const releases = releasesIn(context.store)
    return Response.json({
      releases: describedReleases(await releases.releases(library)),
      channels: await releases.channels(library),
      deployments: await releases.deployments(library),
    })
  })

  router.post('/:library', async (request, context) => {
    const library = await known(context)
    const body = await bodyOf(request)
    const problem = publishProblem(body)
    if (problem) throw new ServerError(problem)
    const sent = body as PublishBody
    const build = await checkedBuild(modules, context, library, sent)
    const made = build && { build: build.app.version, buildLabel: build.app.appJson.label }
    const publish = context.store.oneAtATime(releaseStore(context.store).publish)
    const release = await publish(library, {
      note: sent.note,
      publication: sent.publication,
      layouts: sent.layouts,
      webviews: sent.webviews,
      ...made,
    })
    return Response.json({ release }, { status: 201 })
  })

  // Checked again as it goes, as the app installed may have changed since it was published.
  router.post('/:library/channels/:channel', async (request, context) => {
    const library = await known(context)
    const channel = context.params.channel as ChannelName
    if (!CHANNELS.includes(channel)) throw new ServerError(`No channel "${channel}": there's ${CHANNELS.join(' and ')}.`, 404)
    const number = wholeNumber(((await bodyOf(request)) as { release?: unknown }).release, 'The release')
    const releases = releasesOf(context.store)
    const drawn = await releases.releaseOf(library, number)
    const { error, note } = await channelCheck(modules, context, { library, number, channel, drawn })
    if (error) throw new ServerError(error, 409)
    await context.store.oneAtATime(releases.deploy)(library, channel, number)
    return Response.json({ channels: await releases.channels(library), ...(note && { note }) })
  })

  // Its extensions too, where the module's there to keep them: a release names the very copies it went out with.
  router.post('/:library/:release/restore', async (_request, context) => {
    const library = await known(context)
    const extensions = modules.service('extensions') as ExtensionsService | undefined
    const keepExtensions = extensions && ((kept: string[]) => extensions.keep(context, library, kept))
    const widgets = await releasesOf(context.store).restore(library, wholeNumber(context.params.release, 'The release'), keepExtensions)
    return Response.json({ widgets, revisions: await context.store.revisions(library) })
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
