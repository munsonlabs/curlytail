import type { Config, DOMPurify } from 'dompurify'
import { purify } from '../purify'
import { LINK_SCHEMES } from './shared'

const KEPT_TAGS = ['a', 'b', 'strong', 'i', 'em', 'u', 's', 'sub', 'sup', 'small', 'mark', 'span', 'br', 'code']

const SAFE_HREF = new RegExp(`^(?:(?:${LINK_SCHEMES.join('|')}):|/|#)`, 'i')

const CLEANING: Config = {
  ALLOWED_TAGS: KEPT_TAGS,
  ALLOWED_ATTR: ['href'],
  ALLOWED_URI_REGEXP: SAFE_HREF,
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
}

// An instance of Curlytail's own, so its hook never reaches the app's DOMPurify.
let cleaner: DOMPurify | undefined

function htmlCleaner(): DOMPurify | undefined {
  const factory = purify()
  if (!factory || cleaner) return cleaner
  cleaner = factory()
  cleaner.addHook('uponSanitizeAttribute', (node, data) => {
    if (node.nodeName !== 'A') data.keepAttr = false
  })
  return cleaner
}

export const escapeHtml = (text: string): string => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// The browser's own parser, which runs nothing it reads.
const textOf = (html: string): string => new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''

export function sanitizeHtml(html: string): string {
  if (!/[<&]/.test(html)) return html
  if (typeof DOMParser === 'undefined') return escapeHtml(html.replace(/<[^>]*>/g, ''))
  const clean = html.includes('<') ? htmlCleaner() : undefined
  if (clean?.isSupported) return clean.sanitize(html, CLEANING)
  return escapeHtml(textOf(html))
}
