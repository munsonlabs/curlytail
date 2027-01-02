import { type InjectionKey, type Ref, computed, inject, onScopeDispose, provide, ref, shallowRef } from 'vue'
import { extendKit } from '@curlytail/core'
import type { Definition, Kit, LayoutDefinition, LibraryLoader } from '@curlytail/core'
import { type Webview, isLayoutPart } from '@curlytail/sdk/api'
import { createDraftsLoader } from './drafts'
import { type InstalledAppJson, installAt, installedApp, studioAsked } from './installed'
import { createChannelLoader } from './loaders'
import { listenToStudio } from './listenToStudio'

export interface WebviewOptions {
  webview: Webview
  library?: string
  context?: unknown
  base?: string
  install?: string
  search?: string
}

export interface WebviewPage {
  ready: Ref<boolean>
  failed: Ref<boolean>
  noLibrary: boolean
  kit: Ref<Kit>
  library: Ref<LibraryLoader | undefined>
  definitions: Ref<readonly Definition[]>
  part(name: string): Definition | undefined
  layout(name: string): LayoutDefinition | undefined
  context?: unknown
}

export interface WebviewPageAtOptions {
  install: string
  library: string
  params?: Record<string, string>
  preview?: boolean
  href?: string
  app?: InstalledAppJson
}

const WEBVIEW: InjectionKey<WebviewPage> = Symbol('curlytail-webview')

// The studio its install names, else `base`; another from the address only in a development build (`studioAsked`).
async function webviewStudio({ install, search = '', base = '' }: Pick<WebviewOptions, 'install' | 'search' | 'base'>): Promise<string> {
  const named = studioAsked(search)
  if (named) return named
  const app = install ? await installAt(install).catch(() => undefined) : undefined
  return app?.studio?.replace(/\/+$/, '') ?? base
}

// Where an app opens one of its webviews' pages: the page its install's `app.json` lists, from the install's address,
// asking for the library, what else the page reads, and Preview when the app's page is on it; nothing when it has none.
export function webviewPageAt(
  webview: string,
  { install, library, params = {}, preview = false, href = globalThis.location?.href, app = installedApp() }: WebviewPageAtOptions,
): string | undefined {
  const page = app?.webviews?.[webview]
  if (!page) return undefined
  const address = new URL(page, new URL(install, href))
  address.search = new URLSearchParams({ library, ...params, ...(preview && { channel: 'preview' }) }).toString()
  return address.href
}

interface LoaderWhere extends Pick<WebviewOptions, 'install' | 'search' | 'base'> {
  library: string
  webview: string
  signal: AbortSignal
}

// The drafts are posted by the studio framing the page; the studio the install names keeps the extensions they may name.
async function loaderFor(kit: Kit, { library, webview, signal, ...where }: LoaderWhere) {
  const channel = new URLSearchParams(where.search).get('channel')
  const studio = await webviewStudio(where)
  if (channel === 'drafts') return createDraftsLoader(kit, { library, webview, studio, signal })
  return createChannelLoader(kit, { library, webview, channel: channel === 'preview' ? 'preview' : 'live', base: studio })
}

// A webview's page: its parts from the library the address asks for (`?library=`, else `library`), on the channel it
// asks for (`?channel=preview`, or `drafts` as the studio framing it posts them, else Live), each loaded at once, drawn
// with the app's kit and what the webview adds, as the studio draws them. Framed by the studio, a click can pick.
export function useWebview(
  appKit: Kit,
  {
    webview: { id: webview, parts, sources, blocks },
    library,
    context,
    base = '',
    install,
    search = globalThis.location?.search ?? '',
  }: WebviewOptions,
): WebviewPage {
  const kit = sources || blocks ? extendKit(appKit, { sources, blocks }) : appKit
  const asked = new URLSearchParams(search)
  const shown = asked.get('library') ?? library
  const loader = shallowRef<LibraryLoader>()
  const ready = ref(!shown)
  const failed = ref(!shown)
  if (shown) {
    onScopeDispose(listenToStudio(`${shown}.${webview}`, { drafts: asked.get('channel') === 'drafts' }))
    const leaving = new AbortController()
    onScopeDispose(() => leaving.abort())
    const widgetIds = Object.values(parts).filter((part): part is string => !isLayoutPart(part))
    const hasLayouts = Object.values(parts).some(isLayoutPart)
    void loaderFor(kit, { library: shown, webview, install, search, base, signal: leaving.signal })
      .then((made) => {
        loader.value = made
        return Promise.all([...widgetIds.map((id) => made.load(id)), hasLayouts && made.loadLayouts()])
      })
      .catch((error: Error) => {
        console.error(error)
        failed.value = true
      })
      .finally(() => (ready.value = true))
  }
  const definitions = computed(() => loader.value?.definitions.value ?? [])
  const page: WebviewPage = {
    ready,
    failed,
    noLibrary: !shown,
    kit: computed(() => loader.value?.kit.value ?? kit),
    library: loader,
    definitions,
    part: (name) => definitions.value.find((definition) => definition.id === parts[name]),
    layout: (name) => {
      const part = parts[name]
      return isLayoutPart(part) ? loader.value?.layouts.value.find((layout) => layout.id === part.layout) : undefined
    },
    context,
  }
  provide(WEBVIEW, page)
  return page
}

export function injectWebview(): WebviewPage {
  const page = inject(WEBVIEW, undefined)
  if (!page) throw new Error('[curlytail] <WebviewPart> and <WebviewLayout> are for a page that called useWebview().')
  return page
}
