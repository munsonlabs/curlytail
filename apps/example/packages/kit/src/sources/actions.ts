import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { isStory } from '../feed/isStory'
import { wholeAddress } from '../feed/addresses'
import { bridgeOf } from './bridge'

export const actionsSource = defineSource<Story>({
  id: 'actions',
  label: 'Actions',
  fields: {
    open: { type: 'action', description: 'Open the story, or the story passed (a related story’s row)' },
    openLink: { type: 'action', description: 'Open the story’s link out of the app' },
    openURL: { type: 'action', description: 'Open the address passed (a fetched row’s item.url) out of the app' },
    toggleSave: { type: 'action', description: 'Save or unsave the story' },
    unsave: { type: 'action', description: 'Unsave the saved story whose id is passed' },
    share: { type: 'action', description: 'Share the story' },
  },
  setup: ({ data, context }) => ({
    open(passed?: unknown) {
      const story = isStory(passed) ? passed : data.value
      bridgeOf(context)?.openStory(story.id)
      bridgeOf(context)?.markRead(story.id)
    },
    openLink() {
      if (!data.value.link) return
      bridgeOf(context)?.markRead(data.value.id)
      bridgeOf(context)?.openLink(wholeAddress(data.value.link))
    },
    openURL(url?: unknown) {
      if (typeof url === 'string' && url.trim()) bridgeOf(context)?.openLink(wholeAddress(url))
    },
    toggleSave() {
      const bridge = bridgeOf(context)
      bridge?.toggleSave(data.value.id)
      bridge?.toast(bridge.saved.has(data.value.id) ? 'saved' : 'unsaved')
    },
    unsave(id?: unknown) {
      const bridge = bridgeOf(context)
      if (typeof id !== 'string' || !bridge?.saved.has(id)) return
      bridge.toggleSave(id)
      bridge.toast('unsaved')
    },
    share: () => bridgeOf(context)?.share(data.value.id),
  }),
})
