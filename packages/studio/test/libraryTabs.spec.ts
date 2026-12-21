import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import { defineModule } from '@curlytail/editor/host'
import { createHost } from '@curlytail/studio'
import { libraryMenu } from '../src/router/libraryTabs'

const kit = createKit({ sources: [] })

afterEach(() => vi.unstubAllGlobals())

describe('libraryMenu', () => {
  it('offers Samples for a library of its own, never for one that’s part of another, whose samples come with its app', async () => {
    vi.stubGlobal('fetch', async () => Response.json({ settings: {} }))
    const reels = { kit, owner: 'news' }
    const webviews = defineModule({ name: 'webviews', workspaceFor: (_host, id) => (id === 'news.reels' ? reels : undefined) })
    const host = createHost({ modules: [webviews], app: { id: 'stories', kit } })
    await host.readApp()
    const labels = (library: string) => libraryMenu([webviews], host, library).map((item) => item.label)
    expect([labels('news'), labels('news.reels')]).toEqual([['Samples'], []])
  })
})
