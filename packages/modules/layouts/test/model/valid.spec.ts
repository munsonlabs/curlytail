import { describe, expect, it } from 'vite-plus/test'
import { validateLayout } from '@curlytail/core/editing'
import type { LayoutDefinition } from '@curlytail/core'
import * as edits from '@curlytail/layouts'
import { definitions, kit, layout } from './fixtures'

const EDITS: [string, (given: LayoutDefinition) => LayoutDefinition][] = [
  ['setSlotField', (given) => edits.setSlotField(given, 'sub', 'lead', 'span', { lg: 6 })],
  ['setAt', (given) => edits.setAt(given, undefined, 'side', 'rows', 'md', 2)],
  ['addSlot', (given) => edits.addSlot(given, 'feature').layout],
  ['removeSlot', (given) => edits.removeSlot(given, 'side')],
  ['renameSlot', (given) => edits.renameSlot(given, 'side', 'rail')],
  ['moveSlot', (given) => edits.moveSlot(given, 'sub', 'lead', 0)],
  ['moveToSection', (given) => edits.moveToSection(given, 'lead', 1)],
  ['moveSection', (given) => edits.moveSection(given, 1, -1)],
  ['setRepeat', (given) => edits.setRepeat(given, 0, true)],
  ['setStack', (given) => edits.setStack(given, 1, true)],
  ['addSection', (given) => edits.addSection(given).layout],
  ['setSectionStyle', (given) => edits.setSectionStyle(given, 'sub', 0, 'background', 'var(--w-surface)')],
  ['removeSectionStyle', (given) => edits.removeSectionStyle(edits.setSectionStyle(given, 'sub', 0, 'color', 'red'), undefined, 0)],
  ['addVariant', (given) => edits.addVariant(given).layout],
  ['patchVariant', (given) => edits.patchVariant(given, 'sub', { when: { if: 'app.isActive' } })],
  ['removeVariant', (given) => edits.removeVariant(given, 'sub')],
  ['withMatchTest', (given) => edits.withMatchTest(given, 0, { path: 'app.edition', op: 'equals', value: 'uk' })],
  ['setFullWidth', (given) => edits.setFullWidth(given, 'advert', true)],
  [
    'a fill widget',
    (given) => edits.setSlotField(given, undefined, 'side', 'fill', edits.addFillWidget({ take: 1 }, { widget: 'story-card', variant: 'wide' })),
  ],
]

describe('every edit', () => {
  it.each(EDITS)('%s leaves its input as it was and passes validateLayout as its input did', (_, edit) => {
    const given = layout()
    expect(validateLayout(kit, given, { definitions })).toEqual([])
    const next = edit(given)
    expect(given).toEqual(layout())
    expect(next).not.toBe(given)
    expect(validateLayout(kit, next, { definitions })).toEqual([])
  })
})
