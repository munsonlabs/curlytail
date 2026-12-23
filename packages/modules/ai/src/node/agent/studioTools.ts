import type { Definition, Kit } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import type { AgentTool, BuildStudio } from '../../types/index'
import { libraryKit } from '../libraryKit'
import { json, listed, refused } from './kitTools'

// A studio's tools for an agent: its libraries, a library's drafts, a valid widget saved to them, and a release.

const LIBRARY = { type: 'string', description: "The library's id." }

// `extensionBlocks` where the kit lacks the library's extensions' blocks (`curlytail-ai`): the API's kit has them.
export type ToolsStudio = Pick<BuildStudio, 'libraries' | 'drafts' | 'saveDrafts' | 'publish' | 'makeLive'> &
  Partial<Pick<BuildStudio, 'extensionBlocks'>>

function saveDraft(kit: Kit, studio: ToolsStudio): AgentTool {
  return {
    name: 'save_draft',
    description:
      "Saves a widget to a library's drafts, in place of the one with its id or added at the end, when it's valid. The studio shows it as it opens.",
    inputSchema: {
      type: 'object',
      properties: { library: LIBRARY, widget: { type: 'object', description: 'A widget definition, as JSON.' } },
      required: ['library', 'widget'],
    },
    run: async (args) => {
      const library = String(args.library)
      const widget = args.widget as Definition
      const drafts = (await studio.drafts(library)) as Definition[]
      const others = drafts.filter((each) => each.id !== widget.id)
      const checkedWith = studio.extensionBlocks ? await libraryKit(kit, studio.extensionBlocks, library) : kit
      const problems = validateDefinition(checkedWith, widget, { definitions: [...others, widget] })
      if (hasErrors(problems)) return refused(`Not saved: it isn't valid\n${listed(problems)}`)
      const next = drafts.some((each) => each.id === widget.id) ? drafts.map((each) => (each.id === widget.id ? widget : each)) : [...drafts, widget]
      await studio.saveDrafts(library, next)
      return `Saved ${widget.id} to ${library}'s drafts.`
    },
  }
}

export function listLibraries(studio: Pick<ToolsStudio, 'libraries'>): AgentTool {
  return {
    name: 'list_libraries',
    description: "The studio's libraries.",
    inputSchema: { type: 'object', properties: {} },
    run: async () => json(await studio.libraries()),
  }
}

export function studioTools({ kit, studio, live = false }: { kit?: Kit; studio: ToolsStudio; live?: boolean }): AgentTool[] {
  const tools: AgentTool[] = [
    listLibraries(studio),
    {
      name: 'list_drafts',
      description: "A library's drafts: the widgets the studio is editing, its components among them.",
      inputSchema: { type: 'object', properties: { library: LIBRARY }, required: ['library'] },
      run: async ({ library }) => json(await studio.drafts(String(library))),
    },
    ...(kit ? [saveDraft(kit, studio)] : []),
    {
      name: 'publish',
      description:
        "Publishes a library as the studio's Publish does: its drafts, layouts and look, and its webviews', together as its next release, on Preview to try first.",
      inputSchema: {
        type: 'object',
        properties: { library: LIBRARY, note: { type: 'string', description: 'What changed.' } },
        required: ['library'],
      },
      run: async ({ library, note }) => {
        const published = await studio.publish(String(library), typeof note === 'string' ? note : '')
        if (published.problem !== undefined) return refused(`Nothing was published: ${published.problem}`)
        return `Published release ${published.number} of ${String(library)}, on Preview.`
      },
    },
  ]
  const makeLive: AgentTool = {
    name: 'make_live',
    description: "Puts a release of a library on Live, what readers' apps load.",
    inputSchema: { type: 'object', properties: { library: LIBRARY, release: { type: 'integer', minimum: 1 } }, required: ['library', 'release'] },
    run: async ({ library, release }) => {
      await studio.makeLive(String(library), Number(release))
      return `${String(library)}'s release ${Number(release)} is live.`
    },
  }
  return live ? [...tools, makeLive] : tools
}
