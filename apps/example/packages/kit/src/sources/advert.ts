import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'

// An advert story's slot: its unit, sizes, refresh, and targeting (the story's topics, then its own, then the app's).
export const advertSource = defineSource<Story>({
  id: 'advert',
  label: 'Advert',
  fields: {
    unit: { type: 'string', description: 'The ad unit' },
    sizes: { type: 'string', description: 'Its sizes: "300x250, 320x50" or "fluid"' },
    sizesByWidth: { type: 'object', description: 'Its sizes for each width: { sm, md, lg }' },
    targeting: { type: 'object', description: 'What the ad is asked for with' },
    refresh: { type: 'number', description: 'Seconds between refreshes on screen; 0 for never' },
    isSticky: { type: 'boolean', description: 'The first story’s ad, kept on screen' },
    ads: { type: 'object', description: 'The app’s ad service: none in the studio, a test, or with ads off' },
  },
  setup: ({ data, index, context }) => {
    const slot = computed(() => data.value.advert)
    return {
      unit: computed(() => slot.value?.unit ?? ''),
      sizes: computed(() => slot.value?.sizes ?? ''),
      sizesByWidth: computed(() => slot.value?.sizesByWidth ?? null),
      targeting: computed(() => ({ ...data.value.taxonomy, ...slot.value?.targeting, ...bridgeOf(context)?.adTargeting })),
      refresh: computed(() => slot.value?.refresh ?? 0),
      isSticky: computed(() => index.value === 0 && slot.value?.sticky === true),
      ads: computed(() => bridgeOf(context)?.ads ?? null),
    }
  },
})
