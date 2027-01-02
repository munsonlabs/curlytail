import { createLibraryLoader } from '@curlytail/core'
import type { Definition, FetchedFile, IconSet, Kit, LibraryIndex, LibraryLoader } from '@curlytail/core'
import { hashText, indexEntry } from '@curlytail/core/definitions'
import { DRAFTS_MESSAGE, DRAFTS_READY, type DraftsMessage, apiPaths } from '@curlytail/sdk/api'

export interface DraftsWhere {
  library: string
  webview: string
  // The studio's address; this page's own when it's empty.
  studio: string
  signal?: AbortSignal
}

interface Drafted {
  index: LibraryIndex
  layoutsFile: string | undefined
  layouts: unknown[]
}

const hashOf = (value: unknown) => hashText(JSON.stringify(value))

const isKeptIn = (folder: string) => (address: unknown) =>
  typeof address === 'string' && URL.canParse(address) && new URL(address).href.startsWith(folder)

const isWidget = (given: unknown): given is Definition =>
  typeof given === 'object' && given !== null && typeof (given as { id?: unknown }).id === 'string'

// The drafts as a published index has a library: each widget carried in its entry, under a name its content makes, so
// one that's edited is loaded again and the rest stay as they're drawn. It names only the studio's kept extensions.
function draftedFrom({ widgets, vars, icons, layouts = [], extensions: posted }: DraftsMessage, keptAt: string): Drafted {
  const extensions = Array.isArray(posted) ? posted.filter(isKeptIn(keptAt)) : []
  const layoutsFile = layouts.length ? `layouts.${hashOf(layouts)}.json` : undefined
  const index: LibraryIndex = {
    format: 'blocks-index',
    version: 1,
    ...(vars && { vars }),
    ...(extensions.length && { extensions }),
    ...(icons && { icons: icons as IconSet }),
    ...(layoutsFile && { layouts: layoutsFile }),
    widgets: widgets.filter(isWidget).map((widget) => ({ ...indexEntry(widget, `drafts/${widget.id}.${hashOf(widget)}.json`), definition: widget })),
  }
  return { index, layoutsFile, layouts }
}

const found = (value: unknown): FetchedFile => ({ ok: true, status: 200, json: async () => value })
const NOT_FOUND: FetchedFile = { ok: false, status: 404, json: async () => ({}) }

// A library's drafts as the studio framing the page posts them, each edit as it's made, in the shape a published
// library's loader has: its kit with the extensions they name, its widgets checked and brought up, its look and layouts.
// Only the page's parent is heard, only for the webview's library, and only for the studio's kept extensions: the
// studio's page is on another origin than the studio the install names, so who frames the page can't be checked.
// A page no studio frames has no drafts to draw.
export function createDraftsLoader(kit: Kit, { library, webview, studio, signal }: DraftsWhere): LibraryLoader {
  const parent = globalThis.parent
  const framed = !!parent && parent !== globalThis.window
  const here = globalThis.location?.href ?? 'http://localhost/'
  const keptAt = new URL(`${studio.replace(/\/+$/, '')}${apiPaths.published(`${library}/extensions/`)}`, here).href
  const drafts = `${library}.${webview}`
  let drafted: Drafted | undefined
  let firstPost!: () => void
  const posted = new Promise<void>((resolve) => (firstPost = resolve))
  const indexUrl = new URL(`/drafts/${encodeURIComponent(drafts)}/index.json`, here)

  async function answer(address: string): Promise<FetchedFile> {
    if (!framed) throw new Error('a library’s drafts are drawn only on a page the studio frames')
    await posted
    if (address === indexUrl.href) return found(drafted!.index)
    return new URL(address).pathname.endsWith(`/${drafted!.layoutsFile}`) ? found(drafted!.layouts) : NOT_FOUND
  }

  // A preview draws each edit as it's made, on screen or not.
  const loader = createLibraryLoader(kit, indexUrl, { fetch: answer, drawsChangesAtOnce: true })
  // One at a time, so the last edit is the one drawn however long an earlier one takes; one that fails leaves the last.
  let taking: Promise<unknown> = Promise.resolve()

  function heard(event: MessageEvent) {
    const message = event.data as (DraftsMessage & { type?: unknown }) | undefined
    if (event.source !== parent || message?.type !== DRAFTS_MESSAGE || message.library !== drafts || !Array.isArray(message.widgets)) return
    const first = !drafted
    drafted = draftedFrom(message, keptAt)
    if (first) firstPost()
    else taking = taking.then(() => loader.refresh()).catch(() => undefined)
  }

  addEventListener('message', heard, { signal })
  if (framed) parent.postMessage({ type: DRAFTS_READY, library: drafts }, '*')
  return loader
}
