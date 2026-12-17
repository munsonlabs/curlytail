import type { Config, DOMPurify } from 'dompurify'
import { purify } from '../purify'
import { LINK_SCHEMES } from '../builtin/shared'

const KEPT_TAGS = [
  'p br hr div span h2 h3 h4 h5 h6 ul ol li blockquote pre code',
  'a b strong i em u s sub sup small mark figure figcaption img',
  'table thead tbody tr th td caption',
].flatMap((tags) => tags.split(' '))

const CLEANING: Config = {
  ALLOWED_TAGS: KEPT_TAGS,
  ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'width', 'height', 'colspan', 'rowspan'],
  ALLOWED_URI_REGEXP: new RegExp(`^(?:(?:${LINK_SCHEMES.join('|')}):|/|#)`, 'i'),
  ALLOW_DATA_ATTR: false,
  ALLOW_ARIA_ATTR: false,
}

export interface PreparedHtml {
  html: string
  scripts: string[]
}

const NOTHING: PreparedHtml = { html: '', scripts: [] }

// An instance of Curlytail's own, so the app's DOMPurify is left as it was.
let cleaner: DOMPurify | undefined

// Nothing until DOMPurify's in (`purify()` is reactive, so what asked asks again), and nothing at all where there's no
// DOM to clean in, rather than something unsafe.
export function prepareHtml(raw: string): PreparedHtml {
  if (!raw.trim() || typeof DOMParser === 'undefined') return NOTHING
  const factory = purify()
  if (!factory) return NOTHING
  cleaner ??= factory()
  if (!cleaner.isSupported) return NOTHING
  const page = new DOMParser().parseFromString(raw, 'text/html')
  const scripts = [...page.querySelectorAll('script[src]')]
    .map((script) => script.getAttribute('src') ?? '')
    .filter((src) => /^https:\/\//i.test(src))
  return { html: cleaner.sanitize(raw, CLEANING), scripts }
}
