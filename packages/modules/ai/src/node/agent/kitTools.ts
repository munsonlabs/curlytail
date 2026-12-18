import { readFile, writeFile } from 'node:fs/promises'
import type { Definition, Kit, Problem } from '@curlytail/core'
import { hasErrors, validateDefinition } from '@curlytail/core/editing'
import { describeKit, formatIssue } from '@curlytail/sdk/checks'
import { createEditSchema } from '../../requests/editSchema'
import { applyEdits } from '../../requests/edits'
import type { AgentAnswer, AgentTool, Loaded } from '../../types/index'

// A kit's tools for an agent building widgets: the kit described, its samples, a widget checked as the studio checks
// it, and edits applied all or none. None of them asks an AI.

const json = (value: unknown) => JSON.stringify(value, null, 2)
export const listed = (issues: readonly Problem[]) => issues.map((issue) => formatIssue(issue, { severity: true })).join('\n')

const WIDGET = { type: 'object', description: 'A widget definition, as JSON.' }
const PATH = { type: 'string', description: 'A widget file, instead of `widget`: read, and written back when the edits leave it valid.' }
const COMPONENTS = { type: 'array', items: { type: 'object' }, description: "The library's components, when the widget uses some." }

export interface KitToolsOptions {
  kit: Kit
  samples?: readonly unknown[]
  // A library's components, by its id, for checking a widget that uses them: a studio's, read when asked.
  componentsOf?: (library: string) => Promise<Definition[]>
}

// Every problem with a widget, against the kit and the components given: those a library's widgets can use as blocks.
export function checkWidget(kit: Kit, widget: unknown, components: readonly Definition[] = []): AgentAnswer {
  const issues = validateDefinition(kit, widget, { library: components })
  return { text: issues.length ? listed(issues) : 'ok', isError: hasErrors(issues) }
}

// The widget given, or its file's; or why there's none, for the agent to put right.
async function widgetOf(args: Record<string, unknown>): Promise<Loaded<{ widget: Definition }>> {
  if (args.widget !== undefined) return { widget: args.widget as Definition }
  if (typeof args.path !== 'string') return { problem: 'Give the widget, or the path of its file.' }
  const text = await readFile(args.path, 'utf8').catch(() => undefined)
  if (text === undefined) return { problem: `${args.path} couldn't be read.` }
  try {
    return { widget: JSON.parse(text) as Definition }
  } catch {
    return { problem: `${args.path} isn't JSON.` }
  }
}

const refused = (problem: string) => ({ text: problem, isError: true })

// A file's written back as the edited widget, so it's only one that was read as the widget, and a JSON file.
function writeProblem(args: Record<string, unknown>): string | undefined {
  if (typeof args.path !== 'string') return undefined
  if (args.widget !== undefined) return 'Give the widget or the path of its file, not both: the file is what’s written.'
  if (!args.path.endsWith('.json')) return `${args.path} isn't a widget's file: only a .json file is written.`
}

// Edits applied to a widget, given or a file's, all or none, answering it while it's still valid: written back to the file
// when it's one. What `edit_widget` and `curlytail-ai edit` both do.
export async function editWidget(kit: Kit, args: Record<string, unknown>): Promise<AgentAnswer> {
  const problem = writeProblem(args)
  if (problem) return refused(problem)
  const read = await widgetOf(args)
  if (read.problem !== undefined) return refused(read.problem)
  const { definition, issues } = applyEdits(read.widget, args.edits)
  if (issues.length) return refused(issues.map((issue) => issue.message).join('\n'))
  const problems = validateDefinition(kit, definition, { library: (args.components as Definition[] | undefined) ?? [] })
  if (hasErrors(problems)) return refused(`Not applied: it wouldn't be valid\n${listed(problems)}`)
  if (typeof args.path === 'string') await writeFile(args.path, `${json(definition)}\n`)
  const warned = problems.length ? `\n\nWarnings:\n${listed(problems)}` : ''
  return `${typeof args.path === 'string' ? `${args.path}: written` : json(definition)}${warned}`
}

export function kitTools({ kit, samples = [], componentsOf }: KitToolsOptions): AgentTool[] {
  const { $defs, ...edits } = createEditSchema(kit)
  const library = componentsOf && { library: { type: 'string', description: "A library's id: its components are checked with it." } }
  const componentsFrom = async (args: Record<string, unknown>): Promise<Definition[]> => [
    ...((args.components as Definition[] | undefined) ?? []),
    ...(componentsOf && typeof args.library === 'string' ? await componentsOf(args.library) : []),
  ]

  return [
    {
      name: 'describe_kit',
      description:
        'The kit: its blocks and their props, the data sources widgets read, its themes, tokens and icons. Read it before building or changing a widget.',
      inputSchema: { type: 'object', properties: {} },
      run: () => json(describeKit(kit)),
    },
    {
      name: 'list_samples',
      description: "The app's sample data: what a widget's `match` takes, and what it draws.",
      inputSchema: { type: 'object', properties: {} },
      run: () => json(samples),
    },
    {
      name: 'validate_widget',
      description: 'Every problem with a widget against the kit, and the library\'s components it uses, or "ok".',
      inputSchema: { type: 'object', properties: { widget: WIDGET, path: PATH, components: COMPONENTS, ...library } },
      run: async (args) => {
        const read = await widgetOf(args)
        return read.problem !== undefined ? refused(read.problem) : checkWidget(kit, read.widget, await componentsFrom(args))
      },
    },
    {
      name: 'edit_widget',
      description: 'Applies edits to a widget, all or none, and answers it when it is still valid. With `path`, writes it back to the file.',
      inputSchema: {
        type: 'object',
        properties: { widget: WIDGET, path: PATH, edits, components: COMPONENTS, ...library },
        required: ['edits'],
        $defs,
      },
      run: async (args) => editWidget(kit, { ...args, components: await componentsFrom(args) }),
    },
  ]
}
