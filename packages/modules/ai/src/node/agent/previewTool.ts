import type { Definition } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { isComponent, matchDefinition } from '@curlytail/core/definitions'
import type { AgentTool, DrawWidget } from '../../types/index'
import type { KitOf, SamplesOf } from '../libraryKit'
import { listed, refused } from './kitTools'
import type { ToolsStudio } from './studioTools'

// A picture of a widget as the library draws it, for an agent to set beside the design it's building from.

const WIDTH = 400
const NARROWEST = 120
const WIDEST = 1600

// The sample given, or the first of the library's that the widget's match takes.
const sampleFor = (args: Record<string, unknown>, widget: Definition, samples: readonly unknown[]) =>
  args.sample ?? samples.find((sample) => matchDefinition(sample, [widget]))

export function previewTool(kitOf: KitOf, studio: Pick<ToolsStudio, 'theme' | 'drafts'>, draw: DrawWidget, samplesOf: SamplesOf): AgentTool {
  return {
    name: 'preview_widget',
    description:
      "A picture of a widget as the library draws it, with its look and a sample: set it beside the design's frame to see what still differs.",
    inputSchema: {
      type: 'object',
      properties: {
        library: { type: 'string', description: "The library's id: its look and components draw it." },
        widget: { type: 'object', description: 'A widget definition, as JSON.' },
        sample: { type: 'object', description: "The item to draw it with; else the first of list_samples' its match takes." },
        width: {
          type: 'integer',
          minimum: NARROWEST,
          maximum: WIDEST,
          description: `How wide to draw it, in pixels: the frame's width. ${WIDTH} if left out.`,
        },
      },
      required: ['library', 'widget'],
    },
    run: async (args) => {
      const library = String(args.library)
      const widget = args.widget as Definition
      const [kit, vars, drafts] = await Promise.all([kitOf(library), studio.theme(library), studio.drafts(library) as Promise<Definition[]>])
      const components = drafts.filter((each) => isComponent(each) && each.id !== widget.id)
      const problems = validateDefinition(kit, widget, { definitions: components })
      if (hasErrors(problems)) return refused(`Not drawn: it isn't valid\n${listed(problems)}`)
      const sample = sampleFor(args, widget, samplesOf(library))
      if (sample === undefined) return refused("Not drawn: give a sample, as none of list_samples' is one this widget's match takes.")
      const width = Number.isInteger(args.width) ? Math.min(Math.max(args.width as number, NARROWEST), WIDEST) : WIDTH
      const picture = await draw({ kit, widget, components, vars, sample, width }).catch((error: Error) => error)
      if (picture instanceof Error) return refused(`Not drawn: ${picture.message}`)
      if (!picture) return refused('Not drawn: it needs Playwright’s Chromium here (npx playwright install chromium).')
      return { text: `${widget.id}, drawn ${width}px wide.`, images: [{ data: picture.data, mimeType: picture.mediaType }] }
    },
  }
}
