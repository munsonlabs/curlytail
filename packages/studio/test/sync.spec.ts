import { effectScope, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { createClient } from '@curlytail/sdk/client'
import { useDrafts } from '../src/sync/useDrafts'
import { useLibraryIcons } from '../src/sync/useLibraryIcons'
import { useLibraryTheme } from '../src/sync/useLibraryTheme'

const card: Definition = { version: 2, id: 'card', root: { id: 'title', type: 'Text', props: { text: 'Rail strike called off' } } }
const quote: Definition = { version: 2, id: 'quote', root: { id: 'words', type: 'Text', props: { text: 'Quoted' } } }

const settle = async () => {
  await vi.runAllTimersAsync()
  await nextTick()
}
const conflict = () => Object.assign(new Error('Someone saved the drafts since you opened them.'), { status: 409 })

function draftsClient(drafts: Definition[] = [card]) {
  return { drafts: vi.fn(async () => drafts), saveDrafts: vi.fn(async (_library: string, _widgets: unknown[]) => ({ revision: 2 })) }
}

// As a page holds them: kept while it's open, and what's waiting saved as it goes.
function openDrafts(client: ReturnType<typeof draftsClient>, seed?: Definition[]) {
  const page = effectScope()
  const drafts = page.run(() => useDrafts(client, 'sport', { seed }))!
  return { drafts, leave: () => page.stop() }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('a library’s drafts, kept in step with the server', () => {
  it('saves once after a pause, not on every keystroke', async () => {
    const client = draftsClient()
    const { drafts } = openDrafts(client)
    await settle()
    for (const name of ['S', 'Sp', 'Spo', 'Sport']) {
      drafts.widgets.value = [{ ...card, name }]
      await nextTick()
      await vi.advanceTimersByTimeAsync(50)
    }
    expect(client.saveDrafts).not.toHaveBeenCalled()
    await settle()
    expect(client.saveDrafts.mock.calls).toEqual([['sport', [{ ...card, name: 'Sport' }]]])
  })

  it('says someone else saved first, and keeps the copy being edited', async () => {
    const client = draftsClient()
    client.saveDrafts.mockRejectedValueOnce(conflict())
    const { drafts } = openDrafts(client)
    await settle()
    drafts.widgets.value = [quote]
    await settle()
    expect(drafts.conflict.value).toBe(true)
    expect(drafts.widgets.value).toEqual([quote])
  })

  it('saves a change still waiting when the page is left', async () => {
    const client = draftsClient()
    const { drafts, leave } = openDrafts(client)
    await settle()
    drafts.widgets.value = [quote]
    await nextTick()
    leave()
    expect(client.saveDrafts).toHaveBeenCalledWith('sport', [quote])
  })

  it('starts a library with none from the seed, saved at once', async () => {
    const client = draftsClient([])
    const { drafts } = openDrafts(client, [quote])
    await settle()
    expect(drafts.widgets.value).toEqual([quote])
    expect(client.saveDrafts).toHaveBeenCalledWith('sport', [quote])
  })

  it('saves nothing as an empty library opens with no seed', async () => {
    const client = draftsClient([])
    const { drafts } = openDrafts(client)
    await settle()
    expect([drafts.loaded.value, drafts.widgets.value]).toEqual([true, []])
    expect(client.saveDrafts).not.toHaveBeenCalled()
  })

  it('loads them through the server’s client, as the version this Curlytail writes', async () => {
    vi.useRealTimers()
    const fetch = vi.fn(
      async () => new Response(JSON.stringify({ widgets: [card], revision: 1 }), { headers: { 'content-type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetch)
    const { drafts } = openDrafts(createClient({ base: 'https://studio.example.com' }) as unknown as ReturnType<typeof draftsClient>)
    await vi.waitFor(() => expect(drafts.loaded.value).toBe(true))
    expect(drafts.widgets.value).toEqual([card])
    expect(String((fetch.mock.calls[0] as unknown[])[0])).toBe('https://studio.example.com/api/libraries/sport/drafts')
    vi.unstubAllGlobals()
  })
})

describe('a library’s look and icons', () => {
  it('reads the look and the icon set, saving nothing until they change', async () => {
    const client = {
      theme: vi.fn(async (): Promise<Record<string, unknown>> => ({})),
      saveTheme: vi.fn(async () => ({ revision: 1 })),
      icons: vi.fn(async (): Promise<Record<string, unknown>> => ({})),
      saveIcons: vi.fn(async (_library: string, icons: Record<string, unknown>) => icons),
    }
    const { theme, icons } = effectScope().run(() => ({ theme: useLibraryTheme(client, 'sport'), icons: useLibraryIcons(client, 'sport') }))!
    await settle()
    expect([theme.vars.value, icons.icons.value]).toEqual([{}, {}])
    expect([client.saveTheme.mock.calls.length, client.saveIcons.mock.calls.length]).toEqual([0, 0])
    theme.vars.value = { '--w-accent': 'red' }
    await settle()
    expect(client.saveTheme).toHaveBeenCalledWith('sport', { '--w-accent': 'red' })
  })
})
