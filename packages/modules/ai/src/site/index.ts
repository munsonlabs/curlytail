/** Reading a public website for a model: drawn in a browser where there's one, and only from public addresses. */
export { readSite, pageCss } from './site'
export { summariseCss } from './css/summary'
export { outlinePage } from './markup/outline'
export { fontFaces, firstFamily } from './css/fonts'
export { anyHostBytes, publicBytes } from './public/fetch'
export { lookAtSite } from './browser/headless'
export { assertPublic, isPrivateAddress } from './public/address'
export type { CssSummary, FetchedBytes, FetchedText, FontEnding, FontFaceFile, OnStep, PageWithCss, Shot, SiteRead, SiteSeen, Tally } from './types'
