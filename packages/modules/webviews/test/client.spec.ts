import { describe, expect, it } from 'vite-plus/test'
import { createKit, type Definition } from '@curlytail/core'
import { type AppWebview, type DraftsReader, webviewParts } from '@curlytail/webviews/client'

const kit = createKit({ id: 'reels' })
const overlay: Definition = { version: 2, id: 'clip-overlay', name: 'Overlay', root: { id: 'title', type: 'Text', bind: { text: 'clip.title' } } }
const groups = { version: 1, id: 'groups', kind: 'layout', name: 'Groups', columns: 12, sections: [] }
const reels: AppWebview = { id: 'reels', name: 'Reels', kit, widgets: [overlay], parts: { overlay: 'clip-overlay', groups: { layout: 'groups' } } }

// A studio's server, its libraries' drafts, layouts and looks as `saved` has them.
const serverWith = (saved: Record<string, { widgets?: unknown[]; layouts?: unknown[]; vars?: object }>): DraftsReader =>
  ({
    drafts: async (library: string) => saved[library]?.widgets ?? [],
    layouts: async (library: string) => saved[library]?.layouts ?? null,
    theme: async (library: string) => saved[library]?.vars ?? {},
  }) as unknown as DraftsReader

describe('what a release takes of a library’s webviews, with no studio page open', () => {
  it('is each one’s drafts as saved, in its own look, made with its own kit', async () => {
    const server = serverWith({ 'gazette.reels': { widgets: [overlay], layouts: [groups], vars: { accent: '#b91c1c' } } })
    expect(await webviewParts(server, 'gazette', [reels])).toEqual({
      parts: { reels: { kit, widgets: [overlay], layouts: [groups], vars: { accent: '#b91c1c' } } },
    })
  })

  it('is its own widgets for one never started, and nothing for an app with none', async () => {
    const { parts } = await webviewParts(serverWith({ 'gazette.reels': { layouts: [groups] } }), 'gazette', [reels])
    expect(parts?.reels?.widgets).toEqual([overlay])
    expect(await webviewParts(serverWith({}), 'gazette')).toEqual({ parts: {} })
  })

  it('throws when its drafts couldn’t be read, rather than release its own widgets in their place', async () => {
    const failing = { ...serverWith({}), drafts: async () => Promise.reject(new Error('The server answered 500.')) } as DraftsReader
    await expect(webviewParts(failing, 'gazette', [reels])).rejects.toThrow('The server answered 500.')
  })

  it('says why nothing can go while a part its page draws is missing from the drafts', async () => {
    expect(await webviewParts(serverWith({}), 'gazette', [reels])).toEqual({
      problem: 'Reels draws groups, which its drafts haven’t got: put it back before publishing.',
    })
  })
})
