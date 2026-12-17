import type { JsonSchema } from '@munsonlabs/ghostwriter'
import type { SiteRead } from '@munsonlabs/sitereader'
import { siteName } from '@munsonlabs/sitereader/names'
import type { Attempt } from '../requests/asking'
import type { AiGuide } from '../types/index'
import { type Picture, askWithKit, createAnswerSchema, issuesSaid, userContent } from './content'
import { type Examples, examplesFor } from './examples'
import { askingStep, modelFor } from './models'
import { type Progress, stepper, widgetSteps } from './progress'
import { siteSection } from './site'
import type { AiTools } from './tools'
import { coverKit, layoutsSection, systemFor } from './widgetPrompts'

// New widgets from one prompt, at `/api/widgets`: always a build, so always the larger model. With a site, it's read
// first, its pictures and outline sent with the request.

export interface WidgetsAsked {
  prompt: string
  kit: unknown
  schema: JsonSchema
  samples?: unknown[]
  library?: unknown[]
  layouts?: unknown[]
  reference?: unknown
  guide?: AiGuide
  site?: string
  theme?: Record<string, string>
  feed?: unknown
  image?: Picture
  cover?: 'kit'
  attempt?: Attempt<{ widgets?: unknown; samples?: unknown; theme?: unknown }>
}

const THEME_ANSWER = {
  type: 'object',
  additionalProperties: { type: 'string' },
  description: 'The library\'s look, from the website: { "--w-<token>": "<value>" } for each token to set.',
}

const answerSchema = (schema: JsonSchema, withTheme: boolean) =>
  createAnswerSchema(
    schema,
    (widgets) => ({
      widgets: { ...widgets, minItems: 1, description: 'The new widgets, in the order they join the library.' },
      samples: {
        type: 'array',
        items: { type: 'object' },
        description: "New samples, raw data shaped like the others, one for each widget that no sample's data suits.",
      },
      ...(withTheme && { theme: THEME_ANSWER }),
      missing: {
        type: 'array',
        description: 'What the request needs drawn that no block in the kit draws: each left out, to be built as a block of its own.',
        items: {
          type: 'object',
          properties: {
            what: { type: 'string', description: 'What it is, in a few words: "a turnout gauge"' },
            block: { type: 'string', description: 'A request for a block that draws it, in words, as someone would ask for one' },
          },
          required: ['what', 'block'],
        },
      },
    }),
    'One sentence on what you made.',
  )

function contentFor(asked: WidgetsAsked, site: SiteRead | undefined, ex: Examples) {
  const { prompt, samples = [], library = [], reference, theme, feed, layouts, image, cover, attempt } = asked
  const sections = [`<samples>\n${JSON.stringify(samples)}\n</samples>`, `<library>\n${JSON.stringify(library)}\n</library>`]
  if (reference) sections.push(`<reference>\n${JSON.stringify(reference)}\n</reference>`)
  if (site) sections.push(siteSection(site))
  if (site && theme) sections.push(`<theme>\n${JSON.stringify(theme)}\n</theme>`)
  if (site && feed) sections.push(`<feed>\n${JSON.stringify(feed)}\n</feed>`)
  if (site && layouts?.length) sections.push(layoutsSection(layouts, ex))
  if (cover === 'kit') sections.push(coverKit(ex))
  sections.push(`<request>\n${prompt}\n</request>`)
  if (attempt)
    sections.push(
      `<last_attempt>\n${JSON.stringify(attempt.answer)}\n</last_attempt>`,
      `Those widgets need changing:\n${issuesSaid(attempt.issues)}\nSend them all again, with that done, and a note on what they are.`,
    )
  // The site's pictures first, then a design the request attached.
  return userContent(sections, [...(site?.shots ?? []), image])
}

// A site read for a job, each of sitereader's steps said as the studio's.
export async function siteFor(url: string | undefined, { site }: AiTools, step: (step: string) => void, signal?: AbortSignal) {
  if (!url) return undefined
  const reading = siteName(url)
  try {
    return await site.readSite(url, signal, (sentence) => step(`${reading}: ${sentence.toLowerCase()}`))
  } catch (error) {
    throw new Error(`${reading} couldn’t be read: ${(error as Error).message}`, { cause: error })
  }
}

export async function generateWidgets(asked: WidgetsAsked, signal: AbortSignal | undefined, progress: Progress | undefined, tools: AiTools) {
  const step = stepper(progress)
  const site = await siteFor(asked.site, tools, step, signal)
  step(askingStep(site ? `, with what ${siteName(asked.site!)} looks like` : ''))
  // The library's look is the answer's to set only for a site, and only where the library keeps one.
  const ex = examplesFor(asked.guide)
  const answer = (await askWithKit(
    tools.ask,
    {
      ...modelFor('widgets'),
      system: systemFor(site, asked, ex),
      kit: asked.kit,
      content: contentFor(asked, site, ex),
      schema: answerSchema(asked.schema, Boolean(site && asked.theme)),
      onProgress: widgetSteps(step),
    },
    signal,
  )) as { widgets?: unknown } | undefined
  if (!Array.isArray(answer?.widgets)) throw new Error('The AI answered without widgets.')
  return answer
}
