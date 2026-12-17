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
  shareModules()
  return import(/* @vite-ignore */ new URL(manifest.entry, folder).href)
}
