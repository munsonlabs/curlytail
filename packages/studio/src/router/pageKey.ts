import type { RouteLocationNormalized } from 'vue-router'

// A page is drawn afresh, and opened at its top, when this changes: another route, or another library.
export const pageKey = (route: RouteLocationNormalized) => `${String(route.name)}:${String(route.params.library ?? '')}`
