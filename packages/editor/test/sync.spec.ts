import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import { useDrafts, useLayouts, useLibraryIcons, useLibraryTheme } from '@curlytail/editor'
import { SaveProblem } from '@curlytail/pegboard'
import { createClient } from '@curlytail/sdk/client'
import { card, quote } from './fixtures'

const settle = async () => {
  await vi.runAllTimersAsync()
  await nextTick()
}
const conflict = () => Object.assign(new Error('Someone saved the drafts since you opened them.'), { status: 409 })

function draftsClient(drafts: Definition[] = [card]) {
  return { drafts: vi.fn(async () => drafts), saveDrafts: vi.fn(async (_library: string, _widgets: unknown[]) => ({ revision: 2 })) }
}

function mountDrafts(client: ReturnType<typeof draftsClient>, seed?: Definition[]) {
  let drafts!: ReturnType<typeof useDrafts>
  const Page = defineComponent(() => {
    drafts = useDrafts(client, 'sport', { seed, delay: 100 })
    return () => h(SaveProblem, { conflict: drafts.conflict.value, error: drafts.saveError.value, what: 'this library' })
  })
  const page = mount(Page)
  return { page, drafts: () => drafts }
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('a library’s drafts, kept in step with the server', () => {
  it('saves once after a pause, not on every keystroke', async () => {
    const client = draftsClient()
    const { drafts } = mountDrafts(client)
    await settle()
    for (const name of ['S', 'Sp', 'Spo', 'Sport']) {
      drafts().widgets.value = [{ ...card, name }]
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
    const { page, drafts } = mountDrafts(client)
    await settle()
    drafts().widgets.value = [quote]
    await settle()
    expect(page.text()).toContain('this library')
    expect(page.text()).toContain('Reload')
    expect(drafts().widgets.value).toEqual([quote])
  })

  it('saves a change still waiting when the page is left', async () => {
    const client = draftsClient()
    const { page, drafts } = mountDrafts(client)
    await settle()
    drafts().widgets.value = [quote]
    await nextTick()
    page.unmount()
    expect(client.saveDrafts).toHaveBeenCalledWith('sport', [quote])
  })

  it('starts a library with none from the seed, saved at once', async () => {
    const client = draftsClient([])
    const { drafts } = mountDrafts(client, [quote])
    await settle()
    expect(drafts().widgets.value).toEqual([quote])
    expect(client.saveDrafts).toHaveBeenCalledWith('sport', [quote])
  })

  it('loads them through the server’s client, as the version this Curlytail writes', async () => {
    vi.useRealTimers()
    const fetch = vi.fn(
      async () => new Response(JSON.stringify({ widgets: [card], revision: 1 }), { headers: { 'content-type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetch)
    const { drafts } = mountDrafts(createClient({ base: 'https://studio.example.com' }) as unknown as ReturnType<typeof draftsClient>)
    await vi.waitFor(() => expect(drafts().loaded.value).toBe(true))
    expect(drafts().widgets.value).toEqual([card])
    expect(String((fetch.mock.calls[0] as unknown[])[0])).toBe('https://studio.example.com/api/libraries/sport/drafts')
    vi.unstubAllGlobals()
  })
})

describe('a library’s layouts, look and icons', () => {
  it('starts layouts it never had from the seed, and keeps an emptied list empty', async () => {
    const never = { layouts: vi.fn(async () => null), saveLayouts: vi.fn(async () => ({ revision: 1 })) }
    const emptied = { layouts: vi.fn(async () => []), saveLayouts: vi.fn(async () => ({ revision: 1 })) }
    let started!: ReturnType<typeof useLayouts>
    let kept!: ReturnType<typeof useLayouts>
    mount(defineComponent(() => ((started = useLayouts(never, 'sport', { seed: [{ id: 'front' }] })), () => null)))
    mount(defineComponent(() => ((kept = useLayouts(emptied, 'sport', { seed: [{ id: 'front' }] })), () => null)))
    await settle()
    expect([started.layouts.value, kept.layouts.value]).toEqual([[{ id: 'front' }], []])
    expect(never.saveLayouts).toHaveBeenCalledWith('sport', [{ id: 'front' }])
    expect(emptied.saveLayouts).not.toHaveBeenCalled()
  })

  it('reads the look and the icon set, saving nothing until they change', async () => {
    const client = {
      theme: vi.fn(async (): Promise<Record<string, unknown>> => ({})),
      saveTheme: vi.fn(async () => ({ revision: 1 })),
      icons: vi.fn(async (): Promise<Record<string, unknown>> => ({})),
      saveIcons: vi.fn(async (_library: string, icons: Record<string, unknown>) => icons),
    }
    let theme!: ReturnType<typeof useLibraryTheme>
    let icons!: ReturnType<typeof useLibraryIcons>
    mount(defineComponent(() => ((theme = useLibraryTheme(client, 'sport')), (icons = useLibraryIcons(client, 'sport')), () => null)))
    await settle()
    expect([theme.vars.value, icons.icons.value]).toEqual([{}, {}])
    expect([client.saveTheme.mock.calls.length, client.saveIcons.mock.calls.length]).toEqual([0, 0])
    theme.vars.value = { '--w-accent': 'red' }
    await settle()
    expect(client.saveTheme).toHaveBeenCalledWith('sport', { '--w-accent': 'red' })
  })
})
