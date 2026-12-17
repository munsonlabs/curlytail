import type { AddressRow } from '@curlytail/editor/host'

export const addressRows = ({ feedUrl }: { feedUrl?: string }): AddressRow[] => [
  {
    name: 'feed',
    label: 'Feed',
    description: 'The app showing what’s live, for an app that names no page of its own',
    icon: 'i-lucide-rss',
    built: feedUrl,
  },
]
