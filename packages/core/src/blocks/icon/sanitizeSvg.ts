import { loadPurify, ownPurifier } from '../purify'

const svgCleaner = ownPurifier()

// SVG and nothing else: no scripts, no handlers, no links out. Nothing until DOMPurify is in.
export function sanitizeSvg(svg: string): string | undefined {
  const cleaner = svgCleaner()
  if (!cleaner?.isSupported) return undefined
  const cleaned = cleaner.sanitize(svg, { USE_PROFILES: { svg: true, svgFilters: true } }).trim()
  return /^<svg[\s>]/i.test(cleaned) ? cleaned : undefined
}

export async function cleanSvg(svg: string): Promise<string | undefined> {
  await loadPurify()
  return sanitizeSvg(svg)
}
