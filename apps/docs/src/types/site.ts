import type { DocsHeading } from '@curlytail/pegboard'

/** A page of the site: its address, what its front matter says, where it sits, and its headings. */
export interface SitePage {
  path: string
  /** Its Markdown, from the site's folder: `content/02.core/02.concepts/01.overview.md`. */
  file: string
  title: string
  description: string
  icon?: string
  /** The tab it's under, by its address (`/core`); the home page is under none. */
  tab?: string
  /** The group of the tree it's in, by its title; a page at its tab's top is in none. */
  group?: string
  headings: DocsHeading[]
}

/** A tab along the top: a top folder of `content/`, its first page where it goes. */
export interface SiteTab {
  path: string
  title: string
  icon?: string
  firstPage: string
}

/** A group of a tab's tree: a folder of its pages, or its pages at its top (no title). */
export interface SiteGroup {
  tab: string
  title?: string
  icon?: string
  pages: string[]
}

export interface Site {
  pages: SitePage[]
  tabs: SiteTab[]
  groups: SiteGroup[]
}
