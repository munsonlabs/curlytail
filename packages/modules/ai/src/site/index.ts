/** Reading a public website for a model: drawn in a browser where there's one, and only from public addresses. */
import { loadInBrowser, lookAtSite } from './browser/headless'
import { assertPublic } from './public/address'
import { publicFetching } from './public/fetch'
import { siteReader } from './site'

export const { readSite, pageCss, publicBytes } = siteReader(publicFetching(assertPublic), { lookAtSite, loadInBrowser })
export { summariseCss } from './css/summary'
export { outlinePage } from './markup/outline'
export { fontFaces, firstFamily } from './css/fonts'
export { anyHostBytes } from './public/fetch'
export { lookAtSite, pictureOfMarkup } from './browser/headless'
export { assertPublic, isPrivateAddress } from './public/address'
export type { CssSummary, FetchedBytes, FetchedText, FontEnding, FontFaceFile, OnStep, PageWithCss, Shot, SiteRead, SiteSeen, Tally } from './types'
