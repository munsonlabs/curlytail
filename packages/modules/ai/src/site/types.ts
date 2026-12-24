/** Hears each step of a read as it starts: "Opening the page", "Looking at it on a phone". */
export type OnStep = (step: string) => void

/** A picture of a page, as a model takes one. */
export interface Shot {
  mediaType: 'image/jpeg' | 'image/png'
  /** The picture's bytes, in base64. */
  data: string
}

/** A public site, read for a model (`readSite`). */
export interface SiteRead {
  /** Where the page ended up, redirects followed. */
  url: string
  /** An outline of its page: drawn, with its styles, or its markup alone. */
  outline: string
  /** Whether the outline is of the page as a browser drew it. */
  drawn: boolean
  /** What its CSS says of its look: null when its CSS couldn't be read. */
  look: CssSummary | null
  /** Pictures of it wide and on a phone: none without a browser. */
  shots: Shot[]
}

/** A public site as a browser draws it (`lookAtSite`). */
export interface SiteSeen {
  url: string
  outline: string
  shots: Shot[]
}

/** A value and how often it's used. */
export type Tally = [value: string, times: number][]

/** What a site's CSS says of its look (`summariseCss`), each value with how often it's used, the most used first. */
export interface CssSummary {
  /** The page's `<meta name="theme-color">`, where it has one. */
  themeColor?: string
  colours: Tally
  fonts: Tally
  radii: Tally
  customProperties: Tally
  darkMode: boolean
}

/** A font file a browser would take, by how its address ends. */
export type FontEnding = 'woff2' | 'woff' | 'ttf' | 'otf'

/** An `@font-face` of a site's CSS, with the best file it has (`fontFaces`). */
export interface FontFaceFile {
  family: string
  /** `400`, `700`, or a variable font's two weights (`100 900`). */
  weight: string
  style: 'normal' | 'italic' | 'oblique'
  url: string
  ending: FontEnding
}

/** A public page or stylesheet's text, and where it ended up. */
export interface FetchedText {
  url: URL
  text: string
}

/** A public file's bytes, and where it ended up (`publicBytes`). */
export interface FetchedBytes {
  url: URL
  bytes: Uint8Array
}

/** A page and the stylesheets it links. */
export interface PageAndSheets {
  page: FetchedText
  sheets: FetchedText[]
}

/** A public page and all its CSS (`pageCss`): the CSS joined, and the font files it brings. */
export interface PageWithCss {
  page: FetchedText
  css: string
  fonts: FontFaceFile[]
}
