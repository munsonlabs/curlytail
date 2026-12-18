import type { PreviewFor } from './types/index'

// Whole already, or once the studio fills its own address in.
const WHOLE = /^(https?:\/\/|\{studio\})/i

// The page whole, the site's own address in it, `{library}`, `{feed}` and `{studio}` left for whoever opens it.
export function previewAt(preview: string | undefined, address: string): string | undefined {
  if (!preview) return undefined
  const origin = new URL(address).origin
  const filled = preview.replaceAll('{origin}', origin)
  return WHOLE.test(filled) ? filled : `${origin}${filled.startsWith('/') ? '' : '/'}${filled}`
}

export const previewPage = (preview: string | undefined, { address, library, studio, feed = 'all' }: PreviewFor): string | undefined =>
  previewAt(preview, address)
    ?.replaceAll('{studio}', studio.replace(/\/+$/, ''))
    .replaceAll('{library}', encodeURIComponent(library))
    .replaceAll('{feed}', encodeURIComponent(feed))
