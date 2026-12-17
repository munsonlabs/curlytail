import { shareModules } from '../shared'
import { EXTENSION_MANIFEST, manifestOf } from './addresses'

const STYLES_OF = 'data-curlytail-extension'

function addStyles(folder: string, href: string): Promise<void> {
  const added = [...document.querySelectorAll<HTMLLinkElement>(`link[${STYLES_OF}]`)].some((link) => link.href === href)
  if (added) return Promise.resolve()
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href })
  link.setAttribute(STYLES_OF, folder)
  const loaded = new Promise<void>((resolve, reject) => {
    link.onload = () => resolve()
    link.onerror = () => reject(new Error(`Its stylesheet ${href} couldn't be loaded`))
  })
  document.head.append(link)
  return loaded
}

// Its stylesheets are on the page before its module runs, so its blocks never draw unstyled.
export async function loadExtension(folder: string): Promise<unknown> {
  const answer = await fetch(new URL(EXTENSION_MANIFEST, folder))
  if (!answer.ok) throw new Error(`It has no ${EXTENSION_MANIFEST} (${answer.status})`)
  const manifest = manifestOf(await answer.json().catch(() => undefined))
  if (!manifest) throw new Error(`Its ${EXTENSION_MANIFEST} names no module`)
  if (globalThis.document) await Promise.all(manifest.styles.map((path) => addStyles(folder, new URL(path, folder).href)))
  return importModule(new URL(manifest.entry, folder).href)
}

// A module from its address as it is, a dev link's say, the page's Vue and Curlytail shared with it first.
export function importModule(url: string): Promise<unknown> {
  shareModules()
  return import(/* @vite-ignore */ url)
}

// An extension's styles are the whole page's: a studio that's opened one library's turns them off as it opens another's.
export function showExtensionStyles(folders: readonly string[]): void {
  if (!globalThis.document) return
  const shown = new Set(folders)
  for (const link of document.querySelectorAll<HTMLLinkElement>(`link[${STYLES_OF}]`)) link.disabled = !shown.has(link.getAttribute(STYLES_OF)!)
}
