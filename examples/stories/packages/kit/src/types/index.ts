export interface BriefingItem {
  title: string
}

export interface Story {
  id: string
  type: 'article' | 'quote' | 'briefing' | 'video'
  title?: string
  summary?: string
  section?: string
  image?: string
  published?: string
  breaking?: boolean
  premium?: boolean
  quote?: string
  by?: string
  items?: BriefingItem[]
  highlight?: Story
}

export interface StoriesContext {
  saved: Set<string>
  subscriber: boolean
  edition?: string
  homeTest?: string
  largeText?: boolean
  viewArticle(id: string): void
  toggleSave(id: string): void
  share?(id: string): void
  close?(): void
}
