import { createMemoryHistory } from 'vue-router'
import { vi } from 'vite-plus/test'
import type { Definition } from '@curlytail/core'
import type { StudioModule } from '@curlytail/editor/host'
import type { SignedInAs } from '@curlytail/sdk/api'
import { createStudioApp } from '@curlytail/studio'
import type { LibraryApps } from '../../src/types/index'
import { ADDRESS, appJson } from '../fixtures/installed/app'

export const headline: Definition = {
  version: 2,
  id: 'headline',
  name: 'Headline',
  root: { id: 'title', type: 'Text', props: { text: 'No story' }, bind: { text: 'story.title' } },
}

interface Studio {
  apps: Record<string, LibraryApps>
  suggested?: string
  me?: SignedInAs
}

const ids = ['news', 'sport']

function installedOf(apps: LibraryApps, at: string) {
  const read = ({ name, address }: { name: string; address: string }) =>
    address === at
      ? { name, address, installed: { version: appJson.version, base: `${at}/`, appJson: { ...appJson, webviews: {} } } }
      : { name, address, installed: null, problem: `${name}'s app, at ${address}, couldn't be read: ${address}/app.json answered 404.` }
  return { apps: apps.apps.map(read), ...(apps.edit && { edit: apps.edit }) }
}

// The studio's server, as the studio asks it, over "news" and "sport", each with one draft; and the app installed at
// `at`, its app.json counted as it's read. A page loads an address's app once, so each test installs at its own. `me`,
// who it says is signed in.
export function serve(studio: Studio, at = ADDRESS) {
  const listed = ids.map((id) => ({ id, name: id, createdAt: '2026-01-01T00:00:00.000Z', widgets: 1 }))
  const read = { appJson: 0 }
  const answer = (method: string, path: string, body: Record<string, unknown>): unknown => {
    if (path === '/api/me') return studio.me
    if (path === '/api/settings') return { settings: {} }
    if (path === '/api/libraries') return { libraries: listed }
    if (path === '/api/libraries/summary')
      return { libraries: listed.map((each) => ({ ...each, drafts: [headline], samples: [], look: { vars: {}, icons: {} }, modules: {} })) }
    if (path === '/api/builds/libraries') return { apps: studio.apps, ...(studio.suggested && { suggested: studio.suggested }) }
    const [, , kind, ...rest] = path.split('/')
    if (kind === 'builds') {
      const id = rest[1]!
      if (method === 'PUT') studio.apps[id] = body as unknown as LibraryApps
      return installedOf(studio.apps[id] ?? { apps: [] }, at)
    }
    const [id, part] = rest
    if (!ids.includes(id!)) return undefined
    if (part === 'drafts') return { widgets: [headline], revision: 1 }
    if (part === 'layouts') return { layouts: null, revision: 1 }
    if (part === 'theme') return { vars: {}, revision: 1 }
    if (part === 'icons') return { icons: {} }
    if (part === 'samples') return { samples: {} }
    if (part === 'fonts') return { fonts: {} }
    return undefined
  }
  vi.stubGlobal('fetch', async (url: string | URL, init: RequestInit = {}) => {
    const address = new URL(String(url), location.origin)
    if (address.href === `${at}/app.json`) {
      read.appJson++
      return Response.json(appJson)
    }
    if (address.origin !== location.origin) return new Response('Gone', { status: 404 })
    const answered = answer(init.method ?? 'GET', address.pathname, typeof init.body === 'string' ? JSON.parse(init.body) : {})
    return answered ? Response.json(answered) : Response.json({ error: 'No such thing.' }, { status: 404 })
  })
  return read
}

export function mountStudio(at: string, modules: StudioModule[]) {
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace(at)
  const studio = createStudioApp({ modules, history })
  studio.mount(host)
  return () => {
    studio.unmount()
    host.remove()
  }
}
