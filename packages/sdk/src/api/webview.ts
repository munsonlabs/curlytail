import type { Block, SourceSpec } from '@curlytail/core'
import { LIBRARY_ID, type WebviewPartName } from './parts'

/**
 * A webview as both its page and the studio know it: its id, the sources and blocks its page adds to the app's kit, and
 * the parts it draws by name. The studio entry gives the rest beside it: its name, widgets and samples.
 */
export interface Webview {
  id: string
  sources?: SourceSpec[]
  blocks?: Block[]
  parts: Record<string, WebviewPartName>
}

/** Checks a webview as it's made, once, for its page (`useWebview`) and its studio entry (`defineStudioEntry`) to share. */
export function defineWebview<T extends Webview>(webview: T): T {
  if (typeof webview?.id !== 'string' || !LIBRARY_ID.test(webview.id))
    throw new Error('[curlytail] defineWebview: a webview needs an id, in lowercase letters, digits and dashes (story-page)')
  if (!webview.parts || typeof webview.parts !== 'object')
    throw new Error(`[curlytail] defineWebview: the ${webview.id} webview's parts are its page's widgets by name: { header: 'story-header' }`)
  return webview
}
