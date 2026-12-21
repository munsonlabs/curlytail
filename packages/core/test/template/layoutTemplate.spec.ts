import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { LayoutDefinition, LayoutSection, LayoutSlot } from '@curlytail/core'
import {
  compareLayoutWithTemplate,
  copyFromTemplate,
  mergeLayoutWithTemplate,
  rebaseOnTemplate,
  templateUpdate,
  validateLayout,
  withoutTemplate,
} from '@curlytail/core/editing'

const kit = createKit()

const front: LayoutDefinition = {
  version: 1,
  id: 'front',
  kind: 'layout',
  name: 'Front',
  columns: 12,
  sections: [
    {
      slots: [
        { id: 'lead', span: { md: 12, lg: 8 }, fill: { take: 1 } },
        { id: 'side', span: { lg: 4 }, fill: { take: 2 } },
      ],
    },
    { repeat: true, slots: [{ id: 'card', span: { md: 6, lg: 4 }, fill: { take: 1 } }] },
  ],
  variants: [{ id: 'roomy', label: 'Roomy', overrides: { lead: { span: { lg: 12 } } } }],
}

type Change = (layout: LayoutDefinition) => LayoutDefinition

const withSlot =
  (id: string, change: (slot: LayoutSlot) => LayoutSlot | undefined): Change =>
  (layout) => ({
    ...layout,
    sections: layout.sections.map((section) => ({
      ...section,
      slots: section.slots.flatMap((slot) => (slot.id === id ? (change(slot) ?? []) : [slot])),
    })),
  })
const setSpan = (id: string, lg: number) => withSlot(id, (slot) => ({ ...slot, span: { ...slot.span, lg } }))
const setTake = (id: string, take: number) => withSlot(id, (slot) => ({ ...slot, fill: { ...slot.fill, take } }))
const takeOut = (id: string) => withSlot(id, () => undefined)
const addFirst =
  (at: number, slot: LayoutSlot): Change =>
  (layout) => ({
    ...layout,
    sections: layout.sections.map((section, index) => (index === at ? { ...section, slots: [slot, ...section.slots] } : section)),
  })
const addSection =
  (section: LayoutSection): Change =>
  (layout) => ({ ...layout, sections: [...layout.sections, section] })

const copy = copyFromTemplate(front)
const edit = (...changes: Change[]) => changes.reduce((each, change) => change(each), copy)
const later = (...changes: Change[]) => changes.reduce((each, change) => change(each), front)

describe('a layout copied from its app’s template', () => {
  it('knows the template layout it came from, and itself as copied as its base, and still passes its checks', () => {
    expect(withoutTemplate(copy)).toEqual(front)
    expect(copy.template).toMatchObject({ id: 'front', base: front })
    expect(validateLayout(kit, copy)).toEqual([])
  })

  it('is marked when the template’s layout changes, edited or not, and says so when the template’s is gone', () => {
    const changed = later(setSpan('side', 3))
    expect(templateUpdate(copy, [front])).toBeUndefined()
    expect(templateUpdate(copy, [changed])).toEqual({ gone: false, now: changed, edited: false })
    expect(templateUpdate(edit(setTake('card', 2)), [changed])).toEqual({ gone: false, now: changed, edited: true })
    expect(templateUpdate(copy, [])).toEqual({ gone: true })
  })

  it('is refused a template that isn’t the layout it came from', () => {
    expect(validateLayout(kit, { ...front, template: { id: 'front' } as never }).map((problem) => problem.message)).toContain(
      '"template" is the template layout it was copied from: { "id", "fingerprint", "base" }',
    )
  })
})

describe('an edited layout compared with its changed template layout', () => {
  it('names what each side changed, slot by slot and breakpoint by breakpoint, with no clash where they differ', () => {
    const { template, library, clashes } = compareLayoutWithTemplate(edit(setTake('card', 2)), later(setSpan('side', 3)))
    expect(template).toEqual([{ kind: 'changed', node: 'side', field: 'span.lg', says: 'Changed slot "side"\'s width at lg from 4 to 3' }])
    expect(library).toEqual([{ kind: 'changed', node: 'card', field: 'fill.take', says: 'Changed slot "card"\'s items taken from 1 to 2' }])
    expect(clashes).toEqual([])
  })

  it('names a clash where both changed the same slot’s width, and a slot each side added or took out', () => {
    const draft = edit(setSpan('side', 5), takeOut('card'))
    const now = later(setSpan('side', 3), addFirst(0, { id: 'flash', span: { lg: 12 } }))
    const { template, library, clashes } = compareLayoutWithTemplate(draft, now)
    expect(template.map((change) => change.says)).toEqual(['Changed slot "side"\'s width at lg from 4 to 3', 'Added slot "flash"'])
    expect(library.map((change) => change.says)).toEqual(['Changed slot "side"\'s width at lg from 4 to 5', 'Took out slot "card"'])
    expect(clashes).toEqual([
      expect.objectContaining({
        kind: 'changed',
        node: 'side',
        field: 'span.lg',
        says: 'Both changed slot "side"\'s width at lg',
        template: '3',
        library: '5',
      }),
    ])
  })

  it('knows a section without an id by the slots it holds, though a slot is added at its start', () => {
    const { template, library, clashes } = compareLayoutWithTemplate(
      edit(addFirst(1, { id: 'promo' })),
      later(addSection({ slots: [{ id: 'more' }] })),
    )
    expect(template.map((change) => change.says)).toEqual(['Added section 3', 'Added slot "more"'])
    expect(library.map((change) => change.says)).toEqual(['Added slot "promo"'])
    expect(clashes).toEqual([])
  })

  it('names what a variant changed', () => {
    const now: LayoutDefinition = { ...front, variants: [{ ...front.variants![0]!, overrides: { lead: { span: { lg: 10 } } } }] }
    expect(compareLayoutWithTemplate(copy, now).template).toEqual([
      {
        kind: 'changed',
        node: 'lead',
        variant: 'roomy',
        field: 'span.lg',
        says: 'Changed slot "lead"\'s width at lg in variant "roomy" from 12 to 10',
      },
    ])
  })
})

describe('an edited layout merged with its changed template layout', () => {
  it('takes every change that doesn’t clash, from both, on the template’s now', () => {
    const now = later(setSpan('side', 3), addSection({ id: 'foot', slots: [{ id: 'more' }] }))
    const { layout, unpicked, errors } = mergeLayoutWithTemplate(kit, edit(setTake('card', 2), addFirst(1, { id: 'promo' })), now)
    expect(withoutTemplate(layout)).toEqual({
      ...front,
      sections: [
        {
          slots: [
            { id: 'lead', span: { md: 12, lg: 8 }, fill: { take: 1 } },
            { id: 'side', span: { lg: 3 }, fill: { take: 2 } },
          ],
        },
        { repeat: true, slots: [{ id: 'promo' }, { id: 'card', span: { md: 6, lg: 4 }, fill: { take: 2 } }] },
        { id: 'foot', slots: [{ id: 'more' }] },
      ],
    })
    expect(layout.template).toEqual(rebaseOnTemplate(now, now).template)
    expect(unpicked).toEqual([])
    expect(errors).toEqual([])
  })

  it('keeps this library’s side of a clash until the template’s is picked, and leaves a variant’s order to the slots still there', () => {
    const ordered: LayoutDefinition = { ...front, variants: [{ id: 'roomy', order: ['side', 'lead', 'card'] }] }
    const base = copyFromTemplate(ordered)
    const draft = withSlot('side', () => undefined)({ ...base, sections: base.sections.map((section) => ({ ...section })) })
    const now = setSpan('lead', 6)(setSpan('card', 6)(ordered))
    const clashing = setSpan('lead', 9)(draft)
    const kept = mergeLayoutWithTemplate(kit, clashing, now)
    expect(kept.unpicked).toHaveLength(1)
    expect(kept.layout.sections[0]!.slots).toEqual([{ id: 'lead', span: { md: 12, lg: 9 }, fill: { take: 1 } }])
    expect(kept.layout.variants).toEqual([{ id: 'roomy', order: ['lead', 'card'] }])
    const taken = mergeLayoutWithTemplate(kit, clashing, now, { [kept.unpicked[0]!.id]: 'template' })
    expect(taken.unpicked).toEqual([])
    expect(taken.layout.sections[0]!.slots[0]!.span).toEqual({ md: 12, lg: 6 })
  })
})
