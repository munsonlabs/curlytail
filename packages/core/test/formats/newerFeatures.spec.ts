import { describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import { createPublication, kitManifest } from '@curlytail/core/editing'
import { buildProblems } from '@curlytail/core/definitions'
import { loadPublished, withoutBundle } from '../fixtures'

// A Curlytail that knows a widget feature an older one would ignore and draw wrong: a widget hidden on some screens.
vi.mock('../../src/formats/featureList', () => ({
  FEATURES: [
    {
      id: 'hidden-on',
      kind: 'definition',
      describe: 'Hidden on some screens',
      usedBy: (definition: { hiddenOn?: string[] }) => !!definition.hiddenOn,
    },
  ],
}))

const kit = createKit()
const note: Definition = { version: 2, id: 'note', name: 'Note', root: { id: 'words', type: 'Text', props: { text: 'Hi' } } }
const hidden = { ...note, id: 'hidden', name: 'Hidden', hiddenOn: ['sm'] } as Definition

describe('a widget feature', () => {
  it('is said by what a release publishes, only where a widget uses it', () => {
    const { files, index } = createPublication(kit, [note, hidden])
    const written = Object.fromEntries(index.widgets.map((entry) => [entry.id, JSON.parse(files[entry.file]!)]))
    expect(written.hidden.requires).toEqual(['hidden-on'])
    expect(written.note.requires).toBeUndefined()
  })

  it('is never sent to a build that doesn’t know it, and an older reader skips the widget rather than misdraw it', async () => {
    const before = { ...kitManifest(kit), formats: { definition: 2 } }
    expect(buildProblems([{ name: 'App 1.2', manifest: before }], [note, hidden]).map((problem) => `${problem.part}: ${problem.message}`)).toEqual([
      "Hidden: It uses hidden-on, which the app installed doesn't know: install a newer build of the app first",
    ])
    const fromNewer = { ...note, id: 'later', requires: ['hidden-on', 'glows'] }
    const publication = withoutBundle(createPublication(kit, [note, fromNewer]))
    publication.files[publication.index.widgets[1]!.file] = JSON.stringify(fromNewer)
    expect((await loadPublished(kit, publication)).skipped).toEqual([
      { id: 'later', name: 'Note', problems: [{ message: "It needs glows, which this Curlytail doesn't know: it was made with a newer one" }] },
    ])
  })
})
