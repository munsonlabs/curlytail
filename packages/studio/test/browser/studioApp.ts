import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import { createKit } from '@curlytail/core'
import type { Definition } from '@curlytail/core'
import type { HostApp, StudioModule } from '@curlytail/editor/host'
import { createStudioApp } from '@curlytail/studio'

export const kit = createKit({ sources: [] })

export const card: Definition = { version: 2, id: 'card', root: { id: 'words', type: 'Text', props: { text: 'Rail strike called off' } } }

// The studio's server, as the studio asks it: a library "news" holding one draft.
export function serve() {
  const answers: Record<string, unknown> = {
    '/api/settings': { settings: {} },
    '/api/libraries': { libraries: [{ id: 'news', name: 'News', widgets: 1 }] },
    '/api/libraries/news/drafts': { widgets: [card], revision: 1 },
    '/api/libraries/news/theme': { vars: {}, revision: 1 },
    '/api/libraries/news/icons': { icons: {} },
    '/api/libraries/news/samples': { samples: {} },
    '/api/libraries/news/fonts': { fonts: {} },
  }
  vi.stubGlobal('fetch', async (url: string | URL) => {
    const path = new URL(String(url), location.origin).pathname
    return path in answers ? Response.json(answers[path]) : Response.json({ error: 'No such thing.' }, { status: 404 })
  })
}

export function mountStudio(at: string, { modules = [], app }: { modules?: StudioModule[]; app?: HostApp } = {}) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules, app, history })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}
