import type { Definition, IconSet, LayoutDefinition, TokenValues } from '@curlytail/core'
import { manifestKit } from '@curlytail/core/definitions'
import type { AskedIn, ModuleServices, ReleasesServerContract } from '@curlytail/sdk/server'
import type { ReleasesContext, ReleasesStore } from '../types/index'
import { kitWithAdded } from './buildCheck'
import { installedBuild } from './installedBuild'
import { deployTo, publishSent } from './routes'

// The `releases` service: a library's drafts published on the server, as the studio's Publish does from a page, with
// the kit its app's build says it draws, and put on Preview; and a release made live. For an agent on the API.

type OwnStore = (context: AskedIn) => ReleasesStore

const said = (error: unknown) => ({ problem: (error as Error).message })

// The release a page would send: its drafts, look, icons and layouts, and the extensions' kept copies it names.
async function releaseOfDrafts(modules: ModuleServices, context: AskedIn & ReleasesContext, library: string, note: string) {
  const build = await installedBuild(modules, context, library)
  const manifest = build && kitWithAdded(build)
  if (!build || !manifest) return { problem: `${library} names no app that says what it draws: publish it from the studio.` }
  if (Object.keys((build.app.appJson as { webviews?: object }).webviews ?? {}).length)
    return { problem: `${library}'s app has webviews, whose pages only the studio draws: publish it from the studio.` }
  const { store } = context
  const [widgets, vars, icons, layouts, kept] = await Promise.all([
    store.drafts(library) as Promise<Definition[]>,
    store.theme(library) as Promise<TokenValues>,
    store.icons(library) as Promise<IconSet>,
    store.layouts(library) as Promise<LayoutDefinition[] | undefined>,
    modules.service('extensions')?.keptPaths(context, library),
  ])
  // Loaded only to publish here: it brings Vue, which the server part leaves out as it starts.
  const { createPublication } = await import('@curlytail/core/editing')
  const publication = createPublication(manifestKit(manifest, widgets), widgets, {
    publishedAt: new Date(),
    vars,
    icons,
    ...(kept?.length && { extensions: kept }),
  })
  return { body: { publication, ...(note && { note }), ...(layouts?.length && { layouts }), build: build.app.version } }
}

export function releasesService(own: OwnStore, modules: ModuleServices): { releases: ReleasesServerContract } {
  const as = (context: AskedIn) => ({ ...context, store: own(context) })
  return {
    releases: {
      async publish(context, library, note) {
        try {
          const made = await releaseOfDrafts(modules, as(context), library, note)
          if (made.problem !== undefined) return made
          const release = await publishSent(modules, as(context), library, made.body)
          await deployTo(modules, as(context), library, 'preview', release.number)
          return { number: release.number }
        } catch (error) {
          return said(error)
        }
      },
      makeLive: (context, library, release) => deployTo(modules, as(context), library, 'live', release),
    },
  }
}
