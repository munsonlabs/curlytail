import { describe, expect, it } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import { kitManifest, validateDefinition, validateLayout } from '@curlytail/core/editing'
import { buildProblems, FORMATS, withRequires } from '@curlytail/core/definitions'

const kit = createKit()
const home: LayoutDefinition = { version: 1, id: 'home', name: 'Home', sections: [{ id: 'top', slots: [{ id: 'lead' }] }] }
const note: Definition = { version: 2, id: 'note', root: { id: 'words', type: 'Text', props: { text: 'Hi' } } }
const messages = (problems: readonly { message: string }[]) => problems.map((problem) => problem.message)

describe('the features this Curlytail knows', () => {
  it('are a layout’s full-width items and its sections’ bands, in the order they were added, only ever appended', () => {
    expect(FORMATS.features).toEqual(['layout-widths', 'section-bands'])
  })

  it('are said by a layout that uses one, and by none that doesn’t', () => {
    expect(withRequires(home, 'layout')).toBe(home)
    expect(withRequires({ ...home, widths: { advert: 'full' } }, 'layout').requires).toEqual(['layout-widths'])
    const banded = { ...home, sections: [{ ...home.sections[0]!, style: { background: 'var(--w-surface)' } }] }
    expect(withRequires(banded, 'layout').requires).toEqual(['section-bands'])
    const inVariant = { ...home, variants: [{ id: 'dark', overrides: { top: { style: { background: '#111' } } } }] }
    expect(withRequires(inVariant, 'layout').requires).toEqual(['section-bands'])
    expect(withRequires({ ...home, requires: ['section-bands'] }, 'layout')).toEqual(home)
  })

  it('are refused by a reader that doesn’t know one, in a sentence naming it', () => {
    expect(messages(validateLayout(kit, { ...home, requires: ['bounces'] }))).toContain(
      "It needs bounces, which this Curlytail doesn't know: it was made with a newer one",
    )
    expect(messages(validateDefinition(kit, { ...note, requires: ['glows', 'layout-widths'] }))).toEqual([
      "It needs glows, which this Curlytail doesn't know: it was made with a newer one",
    ])
    expect(validateLayout(kit, { ...home, widths: { advert: 'full' }, requires: ['layout-widths'] })).toEqual([])
  })

  it('are listed in an app’s manifest, and a release never sends a build one it doesn’t know', () => {
    expect(kitManifest(kit).formats.features).toEqual(['layout-widths', 'section-bands'])
    const wide = { ...home, widths: { advert: 'full' as const } }
    const before = { ...kitManifest(kit), formats: { definition: 2 } }
    expect(buildProblems([{ name: 'App 1.2', manifest: before }], [note], [wide])).toEqual([
      {
        build: 'App 1.2',
        part: 'Home',
        message: "It uses layout-widths, which the app installed doesn't know: install a newer build of the app first",
      },
    ])
    expect(buildProblems([{ name: 'App 1.3', manifest: kitManifest(kit) }], [note], [wide])).toEqual([])
  })
})
