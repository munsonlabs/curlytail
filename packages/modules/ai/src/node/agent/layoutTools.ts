import type { Definition, LayoutDefinition, LayoutProblem } from '@curlytail/core'
import { admitLayout } from '@curlytail/core/editing'
import type { AgentTool } from '../../types/index'
import type { KitOf } from '../libraryKit'
import { json, refused } from './kitTools'
import type { ToolsStudio } from './studioTools'

// A library's layouts for an agent: whole pages of its widgets, read, and one saved beside the others.

const LIBRARY = { type: 'string', description: "The library's id." }

export function listLayouts(studio: Pick<ToolsStudio, 'layouts'>): AgentTool {
  return {
    name: 'list_layouts',
    description: "A library's layouts: each a page, its sections and slots placing the app's items, drawn by the library's widgets.",
    inputSchema: { type: 'object', properties: { library: LIBRARY }, required: ['library'] },
    run: async ({ library }) => json((await studio.layouts(String(library))) ?? []),
  }
}

const said = (problem: LayoutProblem) => (problem.slot ? `Slot "${problem.slot}": ${problem.message}` : problem.message)

const withLayout = (layouts: LayoutDefinition[], layout: LayoutDefinition) =>
  layouts.some((each) => each.id === layout.id) ? layouts.map((each) => (each.id === layout.id ? layout : each)) : [...layouts, layout]

export function saveLayout(kitOf: KitOf, studio: Pick<ToolsStudio, 'drafts' | 'layouts' | 'saveLayouts'>): AgentTool {
  return {
    name: 'save_layout',
    description:
      "Saves a layout to a library, in place of the one with its id or added after the others, when it's valid against the kit and the library's widgets. list_layouts shows what one is.",
    inputSchema: {
      type: 'object',
      properties: {
        library: LIBRARY,
        layout: { type: 'object', description: 'A layout definition, as JSON: { version, id, kind: "layout", name, sections }.' },
      },
      required: ['library', 'layout'],
    },
    run: async (args) => {
      const library = String(args.library)
      const definitions = (await studio.drafts(library)) as Definition[]
      const { layout, problems } = admitLayout(await kitOf(library), args.layout, { definitions })
      const errors = problems.filter((problem) => problem.severity !== 'warning')
      if (errors.length) return refused(`Not saved: it isn't valid\n${errors.map(said).join('\n')}`)
      if (typeof layout.id !== 'string' || !layout.id) return refused('Not saved: a layout needs an id, a short name such as "home".')
      const layouts = ((await studio.layouts(library)) ?? []) as LayoutDefinition[]
      await studio.saveLayouts(library, withLayout(layouts, layout))
      return `Saved layout ${layout.id} to ${library}.`
    },
  }
}
