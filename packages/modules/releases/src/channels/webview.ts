import { type InjectionKey, type Ref, computed, inject, onScopeDispose, provide, ref, shallowRef } from 'vue'
import type { Definition, Kit, LayoutDefinition, LibraryLoader } from '@curlytail/core'
import { createDraftsLoader } from './drafts'
import { installAt, studioAsked } from './installed'
import { createChannelLoader } from './loaders'
import { listenForPicking } from './picking'

// A part is a widget, by its id, or a layout (`{ layout: id }`).
export type WebviewPartName = string | { layout: string }

export interface WebviewOptions {
  webview: string
  library?: string
  parts: Record<string, WebviewPartName>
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

const WEBVIEW: InjectionKey<WebviewPage> = Symbol('curlytail-webview')

export const isLayoutPart = (part: unknown): part is { layout: string } =>
  typeof part === 'object' && part !== null && typeof (part as { layout?: unknown }).layout === 'string'

// The studio its install names, else `base`; another from the address only in a development build (`studioAsked`).
export async function webviewStudio({ install, search = '', base = '' }: Pick<WebviewOptions, 'install' | 'search' | 'base'>): Promise<string> {
  const named = studioAsked(search)
  if (named) return named
  const app = install ? await installAt(install).catch(() => undefined) : undefined
  return app?.studio?.replace(/\/+$/, '') ?? base
}

// The drafts need no studio to read from: the one framing the page posts them.
function loaderFor(kit: Kit, library: string, webview: string, where: Pick<WebviewOptions, 'install' | 'search' | 'base'>) {
  const channel = new URLSearchParams(where.search).get('channel')
  const studio = await webviewStudio(where)
  if (channel === 'drafts') return createDraftsLoader(kit, { library, webview, studio, signal })
  return createChannelLoader(kit, { library, webview, channel: channel === 'preview' ? 'preview' : 'live', base: studio })
}

// A webview's page: its parts from the library the address asks for (`?library=`, else `library`), on the channel it
// asks for (`?channel=preview`, or `drafts` as the studio framing it posts them, else Live), each loaded at once. Framed
// by the studio, a click can pick what it lands on.
export function useWebview(
  kit: Kit,
  { webview, library, parts, context, base = '', install, search = globalThis.location?.search ?? '' }: WebviewOptions,
): WebviewPage {
  const asked = new URLSearchParams(search)
  const shown = asked.get('library') ?? library
  const loader = shallowRef<LibraryLoader>()
  const ready = ref(!shown)
  const failed = ref(!shown)
  if (shown) {
    onScopeDispose(listenForPicking(`${shown}.${webview}`))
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
