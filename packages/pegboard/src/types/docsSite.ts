/** A page of a docs site: its title, its address, and what it's about. */
export interface DocsLink {
  title: string
  to: string
  description?: string
  icon?: string
}

/** A heading on a page, for its "On this page": its anchor's `id`, and `depth` 2 for an `h2`. */
export interface DocsHeading {
  id: string
  text: string
  depth: number
}

/** A folder of a docs site's pages, as its tree shows them: without a title, its pages are at the tree's top. */
export interface DocsTreeGroup {
  title?: string
  icon?: string
  pages: DocsLink[]
}

/** A page or a heading search finds: `section` groups it (its tab's name), `page` the page a heading is on. */
export interface DocsSearchItem {
  title: string
  to: string
  section?: string
  page?: string
  description?: string
  icon?: string
}
