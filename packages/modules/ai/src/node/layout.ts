import { siteName } from '@munsonlabs/sitereader/names'
import type { Attempt } from '../requests/asking'
import { askWithKit, issuesSaid, userContent } from './content'
import { askingStep, modelFor } from './models'
import { type Progress, oneSteps, stepper } from './progress'
import { siteSection } from './site'
import type { AiTools } from './tools'
import { siteFor } from './widgets'

// A layout for a library, at `/api/layout`: its widgets laid out as a page, from a website's own when the request
// names one, read first.

export interface LayoutAsked {
  prompt: string
  kit: unknown
  samples?: unknown[]
  widgets?: unknown[]
  layouts?: unknown[]
  layout?: unknown
  site?: string
  attempt?: Attempt<{ layout?: unknown }>
}

export const LAYOUT_SYSTEM = `You lay out a page for an app built with Curlytail. A page is a list of items (the app's data, raw, as <samples> show it), each drawn by the first of the library's widgets whose "match" takes it. A layout says where on the page each item goes. You get the app's kit as JSON (its sources, whose fields are what the data has), the library's widgets (each with its match and its variants), a spread of the samples, and the layouts the library has already; sometimes a website whose page to lay it out like. Answer with one layout and a one-sentence note on what you made.

## What a layout is

- { "version": 1, "id", "kind": "layout", "name", "columns": 12, "sections": [...] }. A new one's "id" is short and kebab-case ("home", "section-front"), and isn't one of <layouts>; one you're changing keeps its own. Leave out "match" and "widths": the studio says which pages use it, and which widgets' items take a row of their own, and keeps a layout's own.
- The page is a grid of "columns" columns. "sections" fill it top to bottom, and each section's "slots" sit side by side, left to right, a row wrapping onto the next when they're wider than the grid.
- A slot is { "id", "span": { "sm"?, "md"?, "lg"? }, "rows"?, "fill"?, "widget"?, "variant"? }. Its "id" says what it holds ("lead", "beside", "band", "card"), and no two slots share one.
- "span" is how many of the grid's columns it takes on a phone ("sm"), a tablet ("md") and a desktop ("lg"); a size left out takes the one below it, and a slot with none is the grid's whole width. On a phone, almost every slot is the whole width.
- "fill" says which items it takes: the next "take" of them (1 when it's left out) that every test in "where" holds for. Each test is the same as one in a widget's "match": { "path", "op", "value" } on the item's raw data, or a bare path ("image", or "!image" for one without). A slot with no "where" takes the next item, whatever it is. An item goes in the first slot that takes it, and only once: a slot that takes anything goes after the slots for particular items, or it takes theirs first.
- A section with "repeat": true goes round, its slots taking more items each time, until none are left: it's the rest of the page. A layout's last section usually repeats. One with "repeat": a number goes round that many times.
- "widget" (a widget's id from <widgets>) draws the slot's items with that widget whatever their match, and "variant" with that variant of it: only where the page draws something its own way (a large lead where the widget's base is a row, say). Most slots leave both out, and the widgets draw what they take. Name only widgets and variants <widgets> has: a layout naming one it hasn't is sent back.
- Write the tests from the samples' own paths and values, as the widgets' matches do: what marks a story out (a field saying what kind it is, a flag, a list of tags), never a value no sample has.
- Every slot takes at least one of the samples, as the page places them top to bottom: one whose "fill" nothing left meets is a hole in the page. Leave out a section the samples can't fill.

## Changing a layout

When the request gives <layout>, it's that layout to change, not a new one: change it as the request asks and answer with it whole. Keep its "id" and its "name" as they are; change only what the request is about, and keep each slot's "id" while it holds what it held (the layout's variants change slots by id). <layouts> are the library's others. Say in the note what you changed and, when something asked can't be done with what the samples have, why.

## A website to lay it out like

When the request names a website you get it as it's drawn: pictures of its page, wide (its top, then a screen further down, then another) and then on a phone, then in <site> an outline of what's on it. Lay the library's widgets out as that page lays out its stories:

- Wide is the desktop ("lg"): read the pictures for how the page's width is shared (a lead story across two thirds beside a list, a band of three equal stories, a grid of four), each as spans of 12. The tablet ("md") is between the two, often the phone's, or two across where the desktop has three or four.
- The phone's pictures are "sm": one story across, mostly, and a smaller one beside another only where the page does that on a phone.
- Its order, top to bottom: what leads the page, then what follows, then the part that goes on for the rest of it, as a repeating section.
- What decides which story goes where on the page, said as "fill": the lead is the newest, or one marked out (live, featured, with a picture); a list of what's latest; a section for a kind (video, opinion) as a slot whose "where" takes that kind. Only what the samples can tell apart: a split the data can't make is one slot.
- Leave out what isn't the app's stories (adverts, sign-up boxes, the site's own menus), and say so in the note.
- The note says which site it was, what you took from its page, and what you left out.`

const TEST = {
  anyOf: [
    { type: 'string' },
    {
      type: 'object',
      properties: {
        path: { type: 'string' },
        op: { type: 'string' },
        value: { anyOf: [{ type: 'string' }, { type: 'number' }, { type: 'boolean' }, { type: 'array', items: { type: 'string' } }] },
      },
      required: ['path', 'op'],
      additionalProperties: false,
    },
  ],
}
const SCREEN_SIZES = {
  type: 'object',
  properties: { sm: { type: 'integer', minimum: 1 }, md: { type: 'integer', minimum: 1 }, lg: { type: 'integer', minimum: 1 } },
  additionalProperties: false,
}
const SLOT = {
  type: 'object',
  properties: {
    id: { type: 'string' },
    span: SCREEN_SIZES,
    rows: SCREEN_SIZES,
    fill: {
      type: 'object',
      properties: { take: { type: 'integer', minimum: 1 }, where: { type: 'array', items: TEST } },
      additionalProperties: false,
    },
    widget: { type: 'string' },
    variant: { type: 'string' },
  },
  required: ['id', 'span'],
  additionalProperties: false,
}
const SECTION = {
  type: 'object',
  properties: { repeat: { anyOf: [{ type: 'boolean' }, { type: 'integer', minimum: 1 }] }, slots: { type: 'array', items: SLOT, minItems: 1 } },
  required: ['slots'],
  additionalProperties: false,
}
const ANSWER = {
  type: 'object',
  properties: {
    layout: {
      type: 'object',
      properties: {
        version: { const: 1 },
        id: { type: 'string' },
        kind: { const: 'layout' },
        name: { type: 'string' },
        columns: { type: 'integer', minimum: 1, maximum: 24 },
        sections: { type: 'array', items: SECTION, minItems: 1 },
      },
      required: ['version', 'id', 'kind', 'name', 'columns', 'sections'],
      additionalProperties: false,
    },
    note: { type: 'string', description: 'One sentence on what you made.' },
  },
  required: ['layout', 'note'],
}

function contentFor({ prompt, samples = [], widgets = [], layouts = [], layout, attempt }: LayoutAsked, site: Awaited<ReturnType<typeof siteFor>>) {
  const sections = [
    `<samples>\n${JSON.stringify(samples)}\n</samples>`,
    `<widgets>\n${JSON.stringify(widgets)}\n</widgets>`,
    `<layouts>\n${JSON.stringify(layouts)}\n</layouts>`,
  ]
  if (layout) sections.push(`<layout>\n${JSON.stringify(layout)}\n</layout>`)
  if (site) sections.push(siteSection(site))
  sections.push(`<request>\n${prompt}\n</request>`)
  if (attempt)
    sections.push(
      `<last_attempt>\n${JSON.stringify(attempt.answer.layout)}\n</last_attempt>`,
      `That layout needs changing:\n${issuesSaid(attempt.issues)}\nSend it again, whole, with that done, and a note on what it is.`,
    )
  return userContent(sections, site?.shots ?? [])
}

export async function generateLayout(asked: LayoutAsked, signal: AbortSignal | undefined, progress: Progress | undefined, tools: AiTools) {
  const step = stepper(progress)
  const site = await siteFor(asked.site, tools, step, signal)
  step(askingStep(site ? `, with how ${siteName(asked.site!)} lays out its page` : ''))
  const answer = (await askWithKit(
    tools.ask,
    {
      ...modelFor('layout'),
      system: LAYOUT_SYSTEM,
      kit: asked.kit,
      content: contentFor(asked, site),
      schema: ANSWER,
      onProgress: oneSteps(step, 'Laying out the page'),
    },
    signal,
  )) as { layout?: { sections?: unknown } } | undefined
  if (!answer?.layout?.sections) throw new Error('The AI answered without a layout.')
  return answer
}
