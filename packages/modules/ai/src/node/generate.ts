import type { JsonSchema } from '@munsonlabs/ghostwriter'
import type { Attempt } from '../requests/asking'
import type { AiGuide } from '../types/index'
import { type Picture, askWithKit, createAnswerSchema, issuesSaid, userContent } from './content'
import { type Examples, examplesFor } from './examples'
import { askingStep, modelFor } from './models'
import { type Progress, oneSteps, stepper } from './progress'
import { widgetRules } from './rules'
import type { AiTools } from './tools'

// Edits to one widget, at `/api/generate`: a tweak asked of a small model, a build of a large one, the kit first.

export interface EditAsked {
  prompt: string
  definition: unknown
  variant?: string
  kind?: 'tweak' | 'build'
  kit: unknown
  schema: JsonSchema
  image?: Picture
  guide?: AiGuide
  attempt?: Attempt<{ edits?: unknown }>
}

const editSystem = (
  ex: Examples,
) => `You change widgets for Curlytail. A widget is a JSON definition: a tree of blocks whose props are fixed values or bound to fields of the app's sources. Curlytail renders it with the app's kit, given below as JSON: its blocks (with their props), its sources (with their fields), its themes, and its design tokens. Use only what the kit has.

You get the widget, the variant being edited, and a request, sometimes with a screenshot or design to copy. Answer with a list of edits, applied in order, and a one-sentence note on what you did. Change only what the request asks for; keep every other node and id. Never change the widget's own "id", even when you replace the whole widget: it's how the app finds it. A request for a new kind of widget changes this one's "name" and "match".

## Edits

- { "op": "set", "node": "<id>", "path": "props.lines", "value": 2 }: a node's props, bind, on, if, style, bindStyle, styleWhen, hover, pressed, focus or slot ("style.padding", "hover.background"). A null value removes it.
- { "op": "set", "path": "vars.--w-accent", "value": "#b91c1c" }: the widget's own name, match, vars, state or props.
- { "op": "set", "variant": "<id>", "path": "overrides.<node>.hidden", "value": true }: a variant's group, when, vars or overrides.
- { "op": "add", "parent": "<id>", "index": 0, "node": { "id", "type", ... } }: index is optional; the end otherwise.
- { "op": "remove", "node": "<id>" }, { "op": "move", "node": "<id>", "parent": "<id>", "index": 0 }
- { "op": "add-variant", "variant": { "id", "group"?, "when"?, "vars"?, "overrides"? } }, { "op": "remove-variant", "variant": "<id>" }
- { "op": "replace", "definition": { ...the whole widget } }: only to build a widget from nothing, or when nearly everything changes.

${widgetRules(ex)}`

function contentFor({ prompt, definition, variant = 'base', image, attempt }: EditAsked) {
  const scope =
    variant === 'base' ? 'You may change anything.' : `The variant "${variant}" is being edited: change only it, unless the request needs the base.`
  const sections = [`<widget>\n${JSON.stringify(definition)}\n</widget>`, `<scope>\n${scope}\n</scope>`, `<request>\n${prompt}\n</request>`]
  if (attempt)
    sections.push(
      `<last_attempt>\n${JSON.stringify(attempt.answer.edits)}\n</last_attempt>`,
      `Those edits didn't work on the widget above:\n${issuesSaid(attempt.issues)}\nSend the complete list again, fixed.`,
    )
  return userContent(sections, [image])
}

export async function generate(asked: EditAsked, signal: AbortSignal | undefined, progress: Progress | undefined, { ask }: AiTools) {
  const step = stepper(progress)
  step(askingStep())
  const answer = (await askWithKit(
    ask,
    {
      ...modelFor(asked.kind === 'build' ? 'build' : 'tweak'),
      system: editSystem(examplesFor(asked.guide)),
      kit: asked.kit,
      content: contentFor(asked),
      schema: createAnswerSchema(
        asked.schema,
        (edits) => ({ edits: { ...edits, description: 'The edits, applied in order.' } }),
        'One sentence on what you did.',
      ),
      onProgress: oneSteps(step, 'Writing the changes'),
    },
    signal,
  )) as { edits?: unknown } | undefined
  // The schema holds the model to its edits, but an answer cut short can still leave them out.
  if (!Array.isArray(answer?.edits)) throw new Error('The AI answered without edits.')
  return answer
}
