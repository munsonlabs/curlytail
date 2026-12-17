export interface AddressRow {
  name: string
  label: string
  description: string
  icon: string
  built?: string
}

export const addressRows = ({ feedUrl }: { feedUrl?: string }): AddressRow[] => [
  {
    name: 'feed',
    label: 'Feed',
    description: 'The app showing what’s live, for an app that names no page of its own',
    icon: 'i-lucide-rss',
    built: feedUrl,
  },
]
