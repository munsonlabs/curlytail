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

export function addressProblem(text: string | undefined) {
  const value = text?.trim()
  if (!value) return undefined
  if (!URL.canParse(value)) return 'Not an address: it starts https:'
  return ['http:', 'https:'].includes(new URL(value).protocol) ? undefined : 'An http or https address'
}
