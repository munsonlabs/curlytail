import { defineSource } from '@curlytail/core'
import type { Photo, Story } from 'example-bridge'
import { computed } from 'vue'
import { wholeAddress } from '../feed/addresses'
import { bridgeOf } from './bridge'

export const gallerySource = defineSource<Story>({
  id: 'gallery',
  label: 'Gallery',
  fields: {
    photos: {
      type: 'list',
      description: 'Every photo',
      item: {
        type: 'object',
        fields: { src: { type: 'string' }, caption: { type: 'string' }, credit: { type: 'string' }, link: { type: 'string' } },
      },
    },
    count: { type: 'number', description: 'How many photos' },
    countLabel: { type: 'string', description: '"12 photos"' },
    cover: { type: 'string', description: 'The first photo' },
    openPhoto: { type: 'action', description: 'A photo tapped, passed: its link opened, else the gallery at it' },
  },
  setup: ({ data, context }) => {
    const photos = computed(() => (data.value.photos ?? []).filter((photo) => photo.src))
    return {
      photos,
      count: computed(() => photos.value.length),
      countLabel: computed(() => `${photos.value.length} photo${photos.value.length === 1 ? '' : 's'}`),
      cover: computed(() => photos.value[0]?.src),
      openPhoto(photo?: unknown) {
        const tapped = photo as Photo | undefined
        if (tapped?.link) return bridgeOf(context)?.openLink(wholeAddress(tapped.link))
        bridgeOf(context)?.openGallery(
          photos.value,
          Math.max(
            0,
            photos.value.findIndex((each) => each.src === tapped?.src),
          ),
        )
      },
    }
  },
})
