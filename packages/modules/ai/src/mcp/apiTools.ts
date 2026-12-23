import type { Definition } from '@curlytail/core'
import { isComponent, manifestKit } from '@curlytail/core/definitions'
import { type Role, roleAtLeast, roleRefusal } from '@curlytail/sdk/api'
import type { ModuleServices } from '@curlytail/sdk/server'
import { kitTools } from '../node/agent/kitTools'
import { type ToolsStudio, listLibraries, studioTools } from '../node/agent/studioTools'
import type { AgentTool, AiToolContext } from '../types/index'

// The kit's tools and the studio's for an agent connected to the API's `/mcp`, as `curlytail-ai mcp` gives them on a
// machine, made for each request as the person its token names. `/mcp/<library>` has that library's kit, its app's
// build's as installed; the studio's tools act on it alone, each held to the role it needs there.

const NO_RELEASES = 'This API runs no releases module, so nothing is published here.'

// The kit the library's app's build says it draws, with the blocks the library's extensions add, as a release checks
// it: none where it names no app, or its build says nothing.
async function kitOf(modules: ModuleServices, context: AiToolContext, library: string) {
  const builds = modules.service('builds')
  const app = await builds?.libraryApp(context, library)
  if (!app) return undefined
  const [manifest, added] = await Promise.all([builds!.kitAt(app), modules.service('extensions')?.blocksOf(context, library)])
  return manifest && manifestKit({ ...manifest, blocks: { ...manifest.blocks, ...added } })
}

const librariesSeenBy = (modules: ModuleServices, context: AiToolContext) => async () => (await modules.service('sharing')?.libraries(context)) ?? []

// The studio as the tools reach it: the libraries the person sees, and the one connected to, at the role they have.
function studioFor(modules: ModuleServices, context: AiToolContext, connected: string): ToolsStudio {
  const here = (library: string) => {
    if (library !== connected) throw new Error(`This connection is for ${connected}: connect to /mcp/${library} for ${library}.`)
  }
  const atLeast = (least: Role, library: string) => {
    here(library)
    if (!roleAtLeast(context.role, least)) throw new Error(roleRefusal(least, context.role, `of ${library}`))
  }
  const releasing = (library: string) => {
    atLeast('publisher', library)
    const releases = modules.service('releases')
    if (!releases) throw new Error(NO_RELEASES)
    return releases
  }
  // The drafts' revision when they were read, so drafts saved from them are refused (a 409) where the studio saved
  // others since, rather than writing over them.
  let readAt: number | undefined
  return {
    libraries: librariesSeenBy(modules, context),
    drafts: async (library) => {
      here(library)
      readAt = (await context.store.revisions(library)).drafts
      return context.store.drafts(library)
    },
    saveDrafts: async (library, widgets) => {
      atLeast('editor', library)
      return context.store.saveDrafts(library, widgets, readAt)
    },
    publish: async (library, note) => releasing(library).publish(context, library, note),
    makeLive: async (library, release) => releasing(library).makeLive(context, library, release),
  }
}

export async function apiTools(context: AiToolContext, modules: ModuleServices): Promise<AgentTool[]> {
  const library = context.params.library
  if (!library) return [listLibraries({ libraries: librariesSeenBy(modules, context) })]
  const kit = await kitOf(modules, context, library)
  const studio = studioFor(modules, context, library)
  const live = roleAtLeast(context.role, 'publisher')
  if (!kit) return studioTools({ studio, live })
  const componentsOf = async (named: string) => ((await studio.drafts(named)) as Definition[]).filter(isComponent)
  const samples = (await context.store.samples(library)).list ?? []
  return [...kitTools({ kit, samples, componentsOf }), ...studioTools({ kit, studio, live })]
}
