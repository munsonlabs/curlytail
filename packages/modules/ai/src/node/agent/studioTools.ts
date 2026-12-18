import type { Definition, Kit } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import type { AgentTool, BuildStudio } from '../../types/index'
import { listed } from './kitTools'

// A studio's tools for an agent: its libraries, a library's drafts, a widget saved to them once it's valid, and a
// release, published as the studio's Publish does, and made live only when `live` allows what readers then see.

const LIBRARY = { type: 'string', description: "The library's id." }
const json = (value: unknown) => JSON.stringify(value, null, 2)

export function studioTools({ kit, studio, live = false }: { kit: Kit; studio: BuildStudio; live?: boolean }): AgentTool[] {
  const tools: AgentTool[] = [
    {
      name: 'list_libraries',
      description: "The studio's libraries.",
      inputSchema: { type: 'object', properties: {} },
      run: async () => json(await studio.libraries()),
    },
    {
      name: 'list_drafts',
      description: "A library's drafts: the widgets the studio is editing, its components among them.",
      inputSchema: { type: 'object', properties: { library: LIBRARY }, required: ['library'] },
      run: async ({ library }) => json(await studio.drafts(String(library))),
    },
    {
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
        const problems = validateDefinition(kit, widget, { library: [...others, widget] })
        if (hasErrors(problems)) return { text: `Not saved: it isn't valid\n${listed(problems)}`, isError: true }
        const next = drafts.some((each) => each.id === widget.id)
          ? drafts.map((each) => (each.id === widget.id ? widget : each))
          : [...drafts, widget]
        await studio.saveDrafts(library, next)
        return `Saved ${widget.id} to ${library}'s drafts.`
      },
    },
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
        if (published.problem !== undefined) return { text: `Nothing was published: ${published.problem}`, isError: true }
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
