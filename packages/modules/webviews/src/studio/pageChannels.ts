import type { PageChannel } from '@curlytail/sdk/api'

export const PAGE_CHANNELS: { value: PageChannel; label: string; icon: string }[] = [
  { value: 'drafts', label: 'Drafts', icon: 'i-lucide-pencil' },
  { value: 'preview', label: 'Preview', icon: 'i-lucide-eye' },
  { value: 'live', label: 'Live', icon: 'i-lucide-radio' },
]
