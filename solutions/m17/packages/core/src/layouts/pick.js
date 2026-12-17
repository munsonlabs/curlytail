import { allHold } from '../definitions/match.js'

/** Whether every test of a layout's `match` holds on the app's context, read by `read`: with none, always. */
export const layoutMatches = (layout, read) => allHold(layout.match, read)

/** The layout a page gets: as a widget is picked for an item, the first whose `match` holds. One with none takes every page, so it goes last. */
export const pickLayout = (layouts, read) => (layouts ?? []).find((layout) => layoutMatches(layout, read))
