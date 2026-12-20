import { defineSource } from '@curlytail/core'
import { followsAll } from 'example-bridge'
import type { Story, Terms } from 'example-bridge'
import { computed } from 'vue'
import { bridgeOf } from './context'
import { TERM_ITEM } from './items'

const hasTerms = (taxonomy: Terms | undefined): taxonomy is Terms => !!taxonomy && Object.keys(taxonomy).length > 0

// A topic and following it. A term story is a topic itself; a follow story suggests terms of a taxonomy, each followed on its own.
export const topicSource = defineSource<Story>({
  id: 'topic',
  label: 'Topic',
  fields: {
    name: { type: 'string', description: 'The topic, or a term story’s term' },
    isFollowed: { type: 'boolean', description: 'The reader follows it' },
    toggleFollow: { type: 'action', description: 'Follow or unfollow it' },
    canFollow: { type: 'boolean', description: 'There’s something to follow, and the reader may' },
    colour: { type: 'string', description: 'A term’s own colour' },
    taxonomy: { type: 'string', description: 'Which taxonomy: teams, places, people' },
    terms: { type: 'list', description: 'A follow story’s featured terms, each with whether it’s followed', item: TERM_ITEM },
    moreTerms: { type: 'list', description: 'The rest of its terms, for showing more', item: TERM_ITEM },
    hasMoreTerms: { type: 'boolean', description: 'There are more terms to show' },
    followTerm: { type: 'action', description: 'Follow or unfollow the term passed (its row’s item)' },
  },
  setup: ({ data, context }) => {
    const bridge = bridgeOf(context)
    const own = computed(() => (hasTerms(data.value.taxonomy) ? data.value.taxonomy : undefined))
    const isFollowing = (terms: Terms | undefined) => !!terms && followsAll(bridge?.followed ?? {}, terms)
    const isFollowed = computed(() => isFollowing(own.value))
    const taxonomy = computed(() => data.value.followTaxonomy ?? Object.keys(data.value.taxonomy ?? {})[0])
    const termIn = (term: unknown): Terms | undefined => {
      const name = (term as { name?: unknown } | undefined)?.name
      return typeof name === 'string' && taxonomy.value ? { [taxonomy.value]: [name] } : undefined
    }
    const limit = computed(() => ((data.value.maxTerms ?? 0) > 0 ? data.value.maxTerms! : Infinity))
    const asItems = (list: { name: string }[] = []) => list.map(({ name }) => ({ name, isFollowed: isFollowing(termIn({ name })) }))
    const terms = computed(() => asItems(data.value.terms?.featured).slice(0, limit.value))
    const moreTerms = computed(() => asItems(data.value.terms?.more).slice(0, Math.max(0, limit.value - terms.value.length)))
    return {
      name: computed(() => data.value.topic ?? (data.value.kind === 'term' ? data.value.headline : undefined)),
      isFollowed,
      toggleFollow() {
        if (own.value) bridge?.follow(own.value, !isFollowed.value)
      },
      canFollow: computed(() => !!own.value && data.value.locked !== true && data.value.followable !== false),
      colour: computed(() => data.value.topicColour),
      taxonomy,
      terms,
      moreTerms,
      hasMoreTerms: computed(() => moreTerms.value.length > 0),
      followTerm(term?: unknown) {
        const terms = termIn(term)
        if (terms) bridge?.follow(terms, !isFollowing(terms))
      },
    }
  },
})
