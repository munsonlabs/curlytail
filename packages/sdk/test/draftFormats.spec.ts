import { afterEach, expect, it, vi } from 'vite-plus/test'
import { createClient } from '@curlytail/sdk/client'

// A Curlytail a step on from the one that saved the drafts, its apps caught up: a widget's `label` became its `name`.
vi.mock('../../core/src/formats/definitionSteps', () => ({
  FIRST_DEFINITION_VERSION: 2,
  WRITE_DEFINITION_VERSION: 3,
  DEFINITION_STEPS: [
    {
      from: 2,
      to: 3,
      changes: [{ describe: 'A label is a name', upgrade: ({ label, ...rest }: Record<string, unknown>) => ({ ...rest, name: label }) }],
    },
  ],
}))

afterEach(() => vi.unstubAllGlobals())

const saved = { version: 2, id: 'note', label: 'Note', root: { id: 'words', type: 'Text' } }
const current = { version: 3, id: 'note', name: 'Note', root: { id: 'words', type: 'Text' } }

function serving(byPath: Record<string, unknown>) {
  vi.stubGlobal('fetch', async (url: string) => {
    const found = Object.entries(byPath).find(([path]) => url.endsWith(path))
    return new Response(JSON.stringify(found?.[1] ?? {}), { status: found ? 200 : 404 })
  })
}

it('answers drafts saved before a format step in the version this Curlytail reads', async () => {
  serving({ '/news/drafts': { widgets: [saved], revision: 1 } })
  expect(await createClient().drafts('news')).toEqual([current])
})

it('brings a snapshot in the history up too, and a library that never had layouts has none', async () => {
  serving({ '/history/1765000000000': { snapshot: { drafts: [saved], theme: {}, layouts: null } }, '/news/layouts': { layouts: null, revision: 0 } })
  const client = createClient()
  expect((await client.historyEntry('news', '1765000000000')).drafts).toEqual([current])
  expect(await client.layouts('news')).toBeNull()
})

it('leaves a widget newer than it reads as it was, for checking to refuse', async () => {
  const newer = { ...current, version: 9 }
  serving({ '/news/drafts': { widgets: [newer], revision: 1 } })
  expect(await createClient().drafts('news')).toEqual([newer])
})
