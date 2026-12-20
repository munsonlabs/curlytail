import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import type { Definition, LayoutDefinition } from '@curlytail/core'
import type { StudioModule } from '@curlytail/editor/host'
import { type ServerModule, createHandler } from '@curlytail/server'
import type { Role } from '@curlytail/sdk/api'
import { createClient } from '@curlytail/sdk/client'
import { createStudioApp } from '@curlytail/studio'
import releasesServer from '@curlytail/releases/server'
import { releasesClient } from '@curlytail/releases/client'
import { card, kit, memoryStorage } from '../fixtures/studio'

export const sample = { kind: 'story', title: 'Harbour reopens' }

// The studio's own server, in the page, over storage in memory: every request the studio sends is answered by it, as
// from a publisher until `actAs` gives the next a role, which is theirs in news, shared with everyone.
export async function serve({ modules = [], widgets = [card()] }: { modules?: ServerModule[]; widgets?: Definition[] } = {}) {
  const { files, storage } = memoryStorage()
  let role: Role | undefined
  const actAs = (next: Role) => void (role = next)
  const handler = createHandler({ auth: () => (role ? { role } : true), modules: [...modules, releasesServer] })
  const answer = async (url: string | URL, init?: RequestInit) => {
    const request = new Request(new URL(url, location.origin), init)
    return (await handler.fetch(request, { storage })) ?? new Response('Not here', { status: 404 })
  }
  vi.stubGlobal('fetch', answer)
  const client = createClient()
  const releases = releasesClient(client, { kit: () => kit })
  await client.createLibrary('news', 'News')
  await client.saveSharing('news', { everyone: true, shares: [] })
  await client.saveDrafts('news', widgets)
  return { files, client, releases, actAs }
}

export function mountStudio(at: string, modules: StudioModule[], { layouts = [] }: { layouts?: LayoutDefinition[] } = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules, history, app: { kit, samples: [sample], widgets: [], layouts } })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}
