import type { PreviewFor } from './types/index'

const WHOLE = /^https?:\/\//i

export function previewPage(preview: string | undefined, { address, library, studio, feed = 'all' }: PreviewFor): string | undefined {
  if (!preview) return undefined
  const origin = new URL(address).origin
  const filled = preview
    .replaceAll('{origin}', origin)
    .replaceAll('{studio}', studio.replace(/\/+$/, ''))
    .replaceAll('{library}', encodeURIComponent(library))
    .replaceAll('{feed}', encodeURIComponent(feed))
  return WHOLE.test(filled) ? filled : `${origin}${filled.startsWith('/') ? '' : '/'}${filled}`
}
