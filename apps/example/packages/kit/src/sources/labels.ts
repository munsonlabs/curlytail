import { defineSource } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { wholeAddress } from '../feed/addresses'
import { bridgeOf } from './bridge'
import { activeFlashes } from './flashes'

export const labelsSource = defineSource<Story>({
  id: 'labels',
  label: 'Labels',
  fields: {
    label: { type: 'string', description: 'The one to show: Breaking, Exclusive, Opinion or Sponsored' },
    isBreaking: { type: 'boolean', description: 'Breaking news' },
    isExclusive: { type: 'boolean', description: 'An exclusive' },
    isOpinion: { type: 'boolean', description: 'Opinion, not news' },
    isSponsored: { type: 'boolean', description: 'Paid for' },
    hasSponsor: { type: 'boolean', description: 'It names a sponsor, or has its logo' },
    sponsorPrompt: { type: 'string', description: 'What goes before the sponsor: "Sponsored by", unless it says' },
    sponsorName: { type: 'string', description: 'The sponsor’s name' },
    sponsorLogo: { type: 'string', description: 'The sponsor’s logo' },
    hasSponsorLink: { type: 'boolean', description: 'The sponsor has a link' },
    openSponsor: { type: 'action', description: 'Open the sponsor’s link out of the app' },
    flashes: {
      type: 'list',
      description: 'Flashes still showing, such as Breaking or a deal',
      item: { type: 'object', fields: { key: { type: 'string' }, text: { type: 'string' } } },
    },
    hasFlashes: { type: 'boolean', description: 'A flash is showing' },
  },
  setup: ({ data, context }) => {
    const sponsor = computed(() => data.value.sponsor ?? {})
    const isBreaking = computed(() => data.value.breaking === true)
    const isExclusive = computed(() => data.value.exclusive === true)
    const isOpinion = computed(() => data.value.kind === 'opinion')
    const hasSponsor = computed(() => !!(sponsor.value.name || sponsor.value.logo))
    const isSponsored = computed(() => data.value.sponsored === true || hasSponsor.value)
    const flashes = computed(() => activeFlashes(data.value.flashes))
    return {
      label: computed(() =>
        isBreaking.value ? 'Breaking' : isExclusive.value ? 'Exclusive' : isOpinion.value ? 'Opinion' : isSponsored.value ? 'Sponsored' : undefined,
      ),
      isBreaking,
      isExclusive,
      isOpinion,
      isSponsored,
      hasSponsor,
      sponsorPrompt: computed(() => sponsor.value.prompt ?? 'Sponsored by'),
      sponsorName: computed(() => sponsor.value.name),
      sponsorLogo: computed(() => sponsor.value.logo),
      hasSponsorLink: computed(() => !!sponsor.value.link),
      openSponsor() {
        if (sponsor.value.link) bridgeOf(context)?.openLink(wholeAddress(sponsor.value.link))
      },
      flashes,
      hasFlashes: computed(() => flashes.value.length > 0),
    }
  },
})
