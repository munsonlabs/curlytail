import type { DOMPurify } from 'dompurify'
import { loadPurify, purify } from '../purify'

// An instance of Curlytail's own, as for a Text's markup, so the app's DOMPurify is left as it was.
let cleaner: DOMPurify | undefined

// SVG and nothing else: no scripts, no handlers, no links out. Nothing until DOMPurify is in.
export function sanitizeSvg(svg: string): string | undefined {
  cleaner ??= purify()?.()
  if (!cleaner?.isSupported) return undefined
  const cleaned = cleaner.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } }).trim()
  return /^<svg[\s>]/i.test(cleaned) ? cleaned : undefined
}

export async function cleanSvg(svg: string): Promise<string | undefined> {
  await loadPurify()
  return sanitizeSvg(svg)
}
