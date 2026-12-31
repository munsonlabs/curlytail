import type { BlockSpec, Definition, Kit, Problem } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { describeKit, formatProblem } from '@curlytail/sdk/checks'
import { createEditSchema } from '../../requests/editSchema'
import { applyEdits } from '../../requests/edits'
import type { AgentAnswer, AgentTool, OrProblem, WebviewKit } from '../../types/index'
import { kitsOf, samplesOf } from '../libraryKit'

// A kit's tools for an agent building widgets, none asking an AI or needing Node: a file is reached through `files`.

export const json = (value: unknown) => JSON.stringify(value, null, 2)
export const listed = (problems: readonly Problem[]) => problems.map((problem) => formatProblem(problem, { severity: true })).join('\n')

const WIDGET = { type: 'object', description: 'A widget definition, as JSON.' }
const PATH = { type: 'string', description: 'A widget file, instead of `widget`: read, and written back when the edits leave it valid.' }
const COMPONENTS = { type: 'array', items: { type: 'object' }, description: "The library's components, when the widget uses some." }

// Reading and writing a widget's file, where there are files.
export interface WidgetFiles {
  read(path: string): Promise<string | undefined>
  write(path: string, text: string): Promise<void>
}

export interface KitToolsOptions {
  kit: Kit
  // The app's webviews' own kits: a webview's library is checked and described with its webview's.
  webviews?: readonly WebviewKit[]
  files?: WidgetFiles
  samples?: readonly unknown[]
  // A library's components, by its id, for checking a widget that uses them: a studio's, read when asked.
  componentsOf?: (library: string) => Promise<Definition[]>
  // The blocks a library's extensions add, by its id, as specs: a studio's, so a widget using them checks as it does there.
  extensionBlocks?: (library: string) => Promise<Record<string, BlockSpec>>
}

// Every problem with a widget, against the kit and the components given: those a library's widgets can use as blocks.
function checkWidget(kit: Kit, widget: unknown, components: readonly Definition[] = []): AgentAnswer {
  const problems = validateDefinition(kit, widget, { definitions: components })
  return { text: problems.length ? listed(problems) : 'ok', isError: hasErrors(problems) }
}

// The widget given, or its file's; or why there's none, for the agent to put right.
async function widgetOf(args: Record<string, unknown>, files?: WidgetFiles): Promise<OrProblem<{ widget: Definition }>> {
  if (args.widget !== undefined) return { widget: args.widget as Definition }
  if (typeof args.path !== 'string' || !files) return { problem: files ? 'Give the widget, or the path of its file.' : 'Give the widget.' }
  const text = await files.read(args.path).catch(() => undefined)
  if (text === undefined) return { problem: `${args.path} couldn't be read.` }
  try {
    return { widget: JSON.parse(text) as Definition }
  } catch {
    return { problem: `${args.path} isn't JSON.` }
  }
}

export const refused = (problem: string) => ({ text: problem, isError: true })

// A file's written back as the edited widget, so it's only one that was read as the widget, and a JSON file.
function writeProblem(args: Record<string, unknown>): string | undefined {
  if (typeof args.path !== 'string') return undefined
  if (args.widget !== undefined) return 'Give the widget or the path of its file, not both: the file is what’s written.'
  if (!args.path.endsWith('.json')) return `${args.path} isn't a widget's file: only a .json file is written.`
}

// Edits applied to a widget, given or a file's, all or none, answering it while it's still valid: written back to the file
// when it's one. What `edit_widget` and `curlytail-ai edit` both do.
export async function editWidget(kit: Kit, args: Record<string, unknown>, files?: WidgetFiles): Promise<AgentAnswer> {
  const problem = writeProblem(args)
  if (problem) return refused(problem)
  const read = await widgetOf(args, files)
  if (read.problem !== undefined) return refused(read.problem)
  const { definition, problems: editProblems } = applyEdits(read.widget, args.edits)
  if (editProblems.length) return refused(editProblems.map(({ message }) => message).join('\n'))
  const problems = validateDefinition(kit, definition, { definitions: (args.components as Definition[] | undefined) ?? [] })
  if (hasErrors(problems)) return refused(`Not applied: it wouldn't be valid\n${listed(problems)}`)
  if (typeof args.path === 'string' && files) await files.write(args.path, `${json(definition)}\n`)
  const warned = problems.length ? `\n\nWarnings:\n${listed(problems)}` : ''
  return `${typeof args.path === 'string' ? `${args.path}: written` : json(definition)}${warned}`
}

export function kitTools({ kit, webviews = [], samples = [], componentsOf, extensionBlocks, files }: KitToolsOptions): AgentTool[] {
  const { $defs, ...edits } = createEditSchema(kit)
  const library = (componentsOf || webviews.length) && {
    library: {
      type: 'string',
      description:
        "A library's id: its components and its extensions' blocks are checked with it, and a webview's (`<library>.<webview>`) with the webview's own kit.",
    },
  }
  const path = files && { path: PATH }
  const componentsFrom = async (args: Record<string, unknown>): Promise<Definition[]> => [
    ...((args.components as Definition[] | undefined) ?? []),
    ...(componentsOf && typeof args.library === 'string' ? await componentsOf(args.library) : []),
  ]
  const kitOf = kitsOf({ kit, webviews, extensionBlocks })
  const samplesFor = samplesOf({ samples, webviews })
  const kitFrom = (args: Record<string, unknown>) => kitOf(typeof args.library === 'string' ? args.library : undefined)

  return [
    {
      name: 'describe_kit',
      description:
        "The kit: its blocks and their props, the data sources widgets read, its themes, tokens and icons. Read it before building or changing a widget, with the library's id for a webview's.",
      inputSchema: { type: 'object', properties: { ...library } },
      run: async (args) => json(describeKit(await kitFrom(args))),
    },
    {
      name: 'list_samples',
      description: "The app's sample data: what a widget's `match` takes, and what it draws. A webview's library's are the webview's.",
      inputSchema: { type: 'object', properties: { ...library } },
      run: (args) => json(samplesFor(typeof args.library === 'string' ? args.library : undefined)),
    },
    {
      name: 'validate_widget',
      description: 'Every problem with a widget against the kit, and the library\'s components it uses, or "ok".',
      inputSchema: { type: 'object', properties: { widget: WIDGET, ...path, components: COMPONENTS, ...library } },
      run: async (args) => {
        const read = await widgetOf(args, files)
        return read.problem !== undefined ? refused(read.problem) : checkWidget(await kitFrom(args), read.widget, await componentsFrom(args))
      },
    },
    {
      name: 'edit_widget',
      description: `Applies edits to a widget, all or none, and answers it when it is still valid.${files ? ' With `path`, writes it back to the file.' : ''}`,
      inputSchema: {
        type: 'object',
        properties: { widget: WIDGET, ...path, edits, components: COMPONENTS, ...library },
        required: ['edits'],
        $defs,
      },
      run: async (args) => editWidget(await kitFrom(args), { ...args, components: await componentsFrom(args) }, files),
    },
  ]
}
