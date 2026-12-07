/** Reading a public website for a model: drawn in a browser where there's one, and only from public addresses. */
export { readSite, pageCss, summariseCss, outlinePage } from './site'
export { fontFaces, firstFamily } from './fonts'
export { publicBytes } from './fetch'
export { lookAtSite } from './browser'
export { assertPublic, isPublicHost, isPrivateAddress } from './address'
export type { CssSummary, FetchedBytes, FetchedText, FontEnding, FontFaceFile, OnStep, PageWithCss, Shot, SiteRead, SiteSeen, Tally } from './types'
