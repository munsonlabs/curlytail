import { admitLayout, allSlots, placeItems, validateLayout } from '@curlytail/core/editing'
import { isComponent } from '@curlytail/core/definitions'
import type { Definition, LayoutDefinition, LayoutProblem, LayoutSlot } from '@curlytail/core'
import { describeKit } from '@curlytail/sdk/checks'
import { spreadOf } from '../feed'
import { siteIn } from '@curlytail/sdk/addresses'
import type { Checked, LayoutAnswer, NewLayoutAsked, NewLayoutChecked, SlotChanges } from '../types/index'

// Asking for a layout and holding what comes back to the kit and the library's widgets.

// What a layout from a website asks, in words: the studio's ask boxes and a build with no page open alike.
export const layoutFrom = (site: string) => `Go to ${site}, look at their front page and lay this library's widgets out as it lays out its stories`

const MAX_SAMPLES = 20

const widgetsForLayout = (widgets: readonly Definition[]) =>
  widgets
    .filter((widget) => !isComponent(widget))
    .map(({ id, name, match, variants }) => ({
      id,
      name,
      ...(match && { match }),
      ...(variants?.length && {
        variants: variants.map(({ id: variant, group, when }) => ({ id: variant, ...(group && { group }), ...(when && { when }) })),
      }),
    }))

// The request for a layout: the kit, a spread of the samples, the library's widgets and its layouts by id and name, and
// from the prompt's own words the site to lay it out like. With `layout`, that one changed, whole.
export function newLayoutRequest({ prompt, kit, samples = [], sampleKey, widgets = [], layouts = [], layout, attempt }: NewLayoutAsked) {
  const site = siteIn(prompt)
  return {
    prompt,
    ...(layout && { layout }),
    ...(site && { site }),
    kit: describeKit(kit),
    samples: spreadOf(samples, MAX_SAMPLES, sampleKey),
    widgets: widgetsForLayout(widgets),
    layouts: layouts.map(({ id, name }) => ({ id, name })),
    ...(attempt !== undefined && { attempt }),
  }
}

const atSlot = (problem: LayoutProblem) => (problem.slot ? `Slot "${problem.slot}": ${problem.message}` : problem.message)

// A slot naming a widget the library hasn't got is refused, not dropped: the layout would place items in a slot that
// draws nothing, and the model is told which.
function slotWidgetProblems(layout: LayoutDefinition, widgets: readonly Definition[]) {
  const problems: string[] = []
  for (const slot of allSlots(layout)) {
    if (slot.variant !== undefined && slot.widget === undefined)
      problems.push(`Slot "${slot.id}" names a variant but no widget: name the widget too, or neither`)
    if (slot.widget === undefined) continue
    const widget = widgets.find((each) => each.id === slot.widget && !isComponent(each))
    if (!widget) problems.push(`Slot "${slot.id}" draws with "${slot.widget}", which isn't one of the library's widgets`)
    else if (slot.variant !== undefined && !(widget.variants ?? []).some((variant) => variant.id === slot.variant))
      problems.push(`Slot "${slot.id}" picks variant "${slot.variant}", which "${widget.id}" hasn't got`)
  }
  return problems
}

// The slots the samples never fill as the page places them: a column missing from a section placed once, or a slot of
// a repeating section never filled however often it goes round. One filled some times round and not others is how
// such a section's meant to go.
function emptySlots(layout: LayoutDefinition, samples: readonly unknown[]): string[] {
  const filled = new Set(
    placeItems(layout, samples)
      .filter((placed) => placed.items.length)
      .map((placed) => `${placed.section}|${placed.slot.id}`),
  )
  return layout.sections.flatMap((section, index) =>
    section.slots.filter((slot: LayoutSlot) => !filled.has(`${index}|${slot.id}`)).map((slot) => slot.id),
  )
}

const emptyAdvice = (id: string) =>
  `Slot "${id}" takes nothing from the samples: fill it with what they have, or leave it out (and a heading over it)`

// An answer held to the kit (`validateLayout`, warnings aside), the library's layouts' ids and its widgets, brought up
// to the version the studio writes. With `advise` and the samples, one leaving slots empty is sent back once as advice:
// a feed can lack today what it has tomorrow.
export function checkNewLayout(
  { kit, widgets = [], layouts = [], samples = [], advise = false }: NewLayoutChecked,
  { layout: given }: LayoutAnswer,
): Checked<{ layout: LayoutDefinition }> {
  if (!given || typeof given !== 'object') return { problems: ['No layout came back.'] }
  const { layout, problems } = admitLayout(kit, given, { check: false })
  if (problems.length) return { problems: problems.map(atSlot) }
  const found = [
    ...validateLayout(kit, layout)
      .filter((problem) => problem.severity !== 'warning')
      .map(atSlot),
    ...(layouts.some((each) => each.id === layout.id) ? [`There's a layout "${layout.id}" already: give it another id`] : []),
    ...slotWidgetProblems(layout, widgets),
  ]
  if (found.length) return { problems: found }
  const empty = advise && samples.length ? emptySlots(layout, samples) : []
  return empty.length ? { problems: empty.map(emptyAdvice), advice: true } : { passed: { layout } }
}

// An answer changing `before`, held as a new one is, and to keeping its id; what the answer can't say is kept from
// `before`: its name (the editor's to change), its match, its variants and its widths.
export function checkChangedLayout(context: NewLayoutChecked, answer: LayoutAnswer, before: LayoutDefinition): Checked<{ layout: LayoutDefinition }> {
  const changed = answer.layout as Partial<LayoutDefinition> | undefined
  if (changed && typeof changed === 'object' && changed.id !== before.id)
    return { problems: [`Keep the layout's id, "${before.id}": it's this layout changed, not a new one`] }
  const { name, match, variants, widths } = before
  // Its widths are checked with, so a full-width item isn't counted in a slot's take.
  const kept = changed && typeof changed === 'object' && widths ? { ...answer, layout: { ...changed, widths } } : answer
  const checked = checkNewLayout(context, kept)
  if ('problems' in checked) return checked
  return {
    passed: {
      layout: { ...checked.passed.layout, ...(name && { name }), ...(match && { match }), ...(variants && { variants }), ...(widths && { widths }) },
    },
  }
}

const slotsById = (layout: LayoutDefinition) => new Map(allSlots(layout).map((slot) => [slot.id, slot]))

// The slots a change added, changed and removed, as the thread says what it did.
export function slotChanges(before: LayoutDefinition, after: LayoutDefinition): SlotChanges {
  const was = slotsById(before)
  const now = slotsById(after)
  return {
    added: [...now.keys()].filter((id) => !was.has(id)),
    changed: [...now.keys()].filter((id) => was.has(id) && JSON.stringify(was.get(id)) !== JSON.stringify(now.get(id))),
    removed: [...was.keys()].filter((id) => !now.has(id)),
  }
}
