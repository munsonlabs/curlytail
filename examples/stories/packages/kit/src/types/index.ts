export interface BriefingItem {
  title: string
}

export interface Story {
  id: string
  type: 'article' | 'quote' | 'briefing' | 'video'
  title?: string
  summary?: string
  section?: string
  published?: string
  breaking?: boolean
  premium?: boolean
  quote?: string
  by?: string
  items?: BriefingItem[]
  highlight?: Story
}

export interface StoriesContext {
  saved: ReadonlySet<string>
  subscriber: boolean
  viewArticle(id: string): void
  toggleSave(id: string): void
}
