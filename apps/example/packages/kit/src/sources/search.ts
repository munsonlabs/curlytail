import { defineSource } from '@curlytail/core'
import type { SearchQuery } from '@curlytail/core'
import type { Story } from 'example-bridge'
import { computed } from 'vue'
import { wholeAddress } from '../feed/addresses'
import { bridgeOf } from './bridge'

const SEARCH_SORTS = [
  { value: 'newest', label: 'Most recent' },
  { value: 'relevance', label: 'Most relevant' },
]

// The site's results page: its words and order in the address, so any language goes through.
const searchAddress = ({ query, sort = 'newest' }: SearchQuery) => wholeAddress(`/search?${new URLSearchParams({ q: query, sort })}`)

export const searchSource = defineSource<Story>({
  id: 'search',
  label: 'Search',
  fields: {
    placeholder: { type: 'string', description: 'What the empty box says' },
    sort: { type: 'string', options: SEARCH_SORTS.map(({ value }) => value), description: 'The order to start with' },
    sorts: {
      type: 'list',
      description: 'The orders to choose from',
      item: { type: 'object', fields: { value: { type: 'string' }, label: { type: 'string' } } },
    },
    submit: { type: 'action', description: 'Search: the results page opened with what was asked' },
  },
  setup: ({ data, context }) => ({
    placeholder: computed(() => data.value.placeholder ?? 'Search the stories'),
    sort: computed(() => data.value.sort ?? 'newest'),
    sorts: SEARCH_SORTS,
    submit(asked?: unknown) {
      const query = asked as SearchQuery | undefined
      if (query?.query?.trim()) bridgeOf(context)?.openLink(searchAddress(query))
    },
  }),
})
