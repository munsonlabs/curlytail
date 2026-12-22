import type { SitePage } from './types/site'

export const SITE_NAME = 'Curlytail'

/** What a page's tab in the browser says: its title, then the site's name. */
export const titleOf = (page?: SitePage) => (page?.title ? `${page.title} - ${SITE_NAME}` : SITE_NAME)
