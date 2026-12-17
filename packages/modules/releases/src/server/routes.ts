import { bodyOf, knownLibrary, ServerError } from '@curlytail/sdk/server'
import type {
  BuildsService,
  BuildToCheck,
  ExtensionsService,
  InstalledApp,
  PublishBody,
  ReleasesRouter,
  ReleasesRouteContext,
  ServerModuleContext,
} from '../types/index'
import { versionName } from '../versions'
import { releaseProblem } from './buildCheck'
import { describedReleases } from './described'
import { drawnBy, publishProblem } from './publication'
import { releaseStore } from './releases'

type Build = BuildToCheck & { app: InstalledApp }

// Nothing without the builds module; `null` for a library naming no app, as it can't be released for one it doesn't name.
async function buildFor({ service }: ServerModuleContext, context: ReleasesRouteContext, library: string): Promise<Build | null | undefined> {
  const builds = service('builds') as BuildsService | undefined
  if (!builds) return undefined
  const app = await builds.libraryApp(context, library)
  if (!app) return null
  return { app, version: versionName(app.version, app.appJson.label), kit: await builds.kitAt(app) }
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
  const problem = releaseProblem(build, drawnBy(body))
  if (problem) throw new ServerError(problem, 409)
  return build
}

export function releasesRoutes(router: ReleasesRouter, modules: ServerModuleContext) {
  router.get('/:library', async (_request, context) => {
    const library = await knownLibrary(context, { webviews: false })
    return Response.json({ releases: describedReleases(await releaseStore(context.store).releases(library)) })
  })

  router.post('/:library', async (request, context) => {
    const library = await knownLibrary(context, { webviews: false })
    const body = await bodyOf(request)
    const problem = publishProblem(body)
    if (problem) throw new ServerError(problem)
    const sent = body as PublishBody
    const build = await checkedBuild(modules, context, library, sent)
    const made = build && { build: build.app.version, buildLabel: build.app.appJson.label }
    const publish = context.store.oneAtATime(releaseStore(context.store).publish)
    const release = await publish(library, { note: sent.note, publication: sent.publication, layouts: sent.layouts, ...made })
    return Response.json({ release }, { status: 201 })
  })
}
