import { createMemoryHistory } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { createKit } from '@curlytail/core'
import extensions from '@curlytail/extensions/studio'
import extensionsServer from '@curlytail/extensions/server'
import { createHandler } from '@curlytail/server'
import type { Role } from '@curlytail/sdk/api'
import { createClient } from '@curlytail/sdk/client'
import { createStudioApp } from '@curlytail/studio'
import ai from '@curlytail/ai/studio'
import { AI_BLOCK_GROUP } from '@curlytail/ai/requests'

const CODE = `class AiDial extends HTMLElement {
  constructor() { super(); this.attachShadow({ mode: 'open' }) }
  connectedCallback() { this.shadowRoot.innerHTML = '<style>:host{display:block;color:var(--w-accent)}</style>A dial at 50' }
}
if (!customElements.get('ai-dial')) customElements.define('ai-dial', AiDial)
export default { blocks: [{ type: 'AiDial', element: 'ai-dial', label: 'Dial', group: ${JSON.stringify(AI_BLOCK_GROUP)}, container: false,
  props: { value: { type: 'number', default: 50, accepts: ['number'], description: 'How far round, out of 100' } } }] }`

function memoryStorage() {
  const files = new Map<string, Uint8Array>()
  return {
    read: async (key: string) => (files.has(key) ? new TextDecoder().decode(files.get(key)) : undefined),
    readBytes: async (key: string) => files.get(key),
    write: async (key: string, text: string) => void files.set(key, new TextEncoder().encode(text)),
    writeBytes: async (key: string, bytes: Uint8Array) => void files.set(key, bytes),
    list: async (folder: string) => [...files.keys()].filter((key) => key.startsWith(`${folder}/`)).sort(),
    remove: async (key: string) => [...files.keys()].forEach((each) => (each === key || each.startsWith(`${key}/`)) && files.delete(each)),
  }
}

// The studio's own server in the page, with the extensions module, and its API answering the AI itself (`/api/ai/…`)
// by `answers`; with a `role`, "news" shared with everyone, and whoever the page signs in as that role across the studio.
async function studioWith(answers: Record<string, () => unknown>, role?: Role) {
  const storage = memoryStorage()
  let signedIn: true | { person: string; role: Role } = true
  const handler = createHandler({ auth: () => signedIn, modules: [extensionsServer] })
  const real = globalThis.fetch
  vi.stubGlobal('fetch', async (url: string | URL | Request, init?: RequestInit) => {
    const asked = new URL(url instanceof Request ? url.url : url, location.href)
    if (asked.pathname === '/api/ai/hosted') return Response.json({ hosted: true })
    if (answers[asked.pathname]) return Response.json(answers[asked.pathname]!())
    if (!asked.pathname.startsWith('/api/') && !asked.pathname.startsWith('/published/')) return real(url, init)
    return (await handler.fetch(new Request(asked, init), { storage })) ?? new Response('Not here', { status: 404 })
  })
  const client = createClient()
  await client.createLibrary('news', 'News')
  if (role) {
    await client.requests.api('PUT', '/api/libraries/news/access', { access: { everyone: true, shares: [] } })
    signedIn = { person: 'kit@example.com', role }
  }
  const host = document.createElement('div')
  document.body.append(host)
  const history = createMemoryHistory()
  history.replace('/libraries/news/extensions')
  const studio = createStudioApp({ modules: [ai, extensions], history, app: { kit: createKit({ id: 'stories' }), samples: [] } })
  studio.mount(host)
  return {
    client,
    unmount: () => {
      studio.unmount()
      host.remove()
    },
  }
}

let unmount: (() => void) | undefined
afterEach(() => {
  unmount?.()
  vi.unstubAllGlobals()
})

describe('a new block, asked for on the Extensions page, in a browser', () => {
  it('draws in a sandboxed frame before Keep adds it to the library’s AI blocks extension', async () => {
    const blocks = vi.fn(() => ({ name: 'Dial', code: CODE, note: 'A dial filling to its value.' }))
    const studio = await studioWith({ '/api/ai/blocks': blocks })
    unmount = studio.unmount
    await page.getByRole('textbox', { name: 'What to ask for' }).fill('A dial')
    await page.getByRole('button', { name: /^Generate/ }).click()
    await expect.element(page.getByText('A dial filling to its value.')).toBeVisible()
    const frame = page.getByTitle('The block, drawn as it defaults')
    await expect.element(frame).toBeVisible()
    expect(frame.element().getAttribute('sandbox')).toBe('allow-scripts')
    // Drawn, the frame says how tall it is, a page of its own the studio's can't reach into.
    await expect.poll(() => (frame.element() as HTMLIFrameElement).style.height).not.toBe('160px')
    const kept = async () => ((await studio.client.requests.api('GET', '/api/extensions/news')) as { extensions: { name: string }[] }).extensions
    expect(await kept()).toEqual([])
    await page.getByRole('button', { name: 'Keep' }).click()
    await expect.poll(async () => (await kept()).map((each) => each.name)).toEqual(['ai-blocks'])
  })
})

describe('a new block, for a viewer', () => {
  it('is off, the ask saying who can, with nothing to start from', async () => {
    const studio = await studioWith({ '/api/ai/blocks': () => ({}) }, 'viewer')
    unmount = studio.unmount
    const field = page.getByRole('textbox', { name: 'What to ask for' })
    await expect.element(field).toBeDisabled()
    await expect.element(field).toHaveAttribute('placeholder', 'Only an editor or a publisher can do this: you’re a viewer of News.')
    expect(document.querySelector('.prompt-starters')).toBeNull()
  })
})
