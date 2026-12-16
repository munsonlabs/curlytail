import { MOST_FEEDS } from '@curlytail/sdk/api'
import { isObject, isWebAddress } from './values'

function feedsProblem(feeds: unknown): string | undefined {
  if (!Array.isArray(feeds)) return 'A library’s feeds are a list: [{ url, label }].'
  if (feeds.length > MOST_FEEDS) return `A library loads from ${MOST_FEEDS} feeds at most.`
  if (!feeds.every((feed) => isObject(feed) && isWebAddress(feed.url))) return 'Each feed is { url, label }, its address an http(s) one.'
  if (!feeds.every((feed) => feed.label === undefined || (typeof feed.label === 'string' && feed.label.length <= 80)))
    return 'A feed’s label is a few words.'
}

// A lone `url` is a library kept before it could have more feeds than one.
export function samplesProblem(samples: unknown): string | undefined {
  if (!isObject(samples)) return 'Send { samples: { feeds, list } }.'
  const { url, feeds, list } = samples
  if (url !== undefined && !isWebAddress(url)) return 'The samples’ address is an http(s) one.'
  if (feeds !== undefined) {
    const problem = feedsProblem(feeds)
    if (problem) return problem
  }
  if (list !== undefined && !(Array.isArray(list) && list.every(isObject))) return 'The samples’ list is a list of objects.'
}
