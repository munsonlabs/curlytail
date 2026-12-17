import type { AddressRow } from '@curlytail/editor/host'

export const addressRows = ({ pageUrl }: { pageUrl?: string }): AddressRow[] => [
  {
    name: 'page',
    label: 'Page',
    description: 'The app showing what’s live, for an app that names no page of its own',
    icon: 'i-lucide-rss',
    built: pageUrl,
  },
]
