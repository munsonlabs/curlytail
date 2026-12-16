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

export function addressProblem(text: string | undefined) {
  const value = text?.trim()
  if (!value) return undefined
  if (!URL.canParse(value)) return 'Not an address: it starts https:'
  return ['http:', 'https:'].includes(new URL(value).protocol) ? undefined : 'An http or https address'
}
