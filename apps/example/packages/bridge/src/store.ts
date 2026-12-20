import type { NativeSide } from './types'

export const stateOf = (native: NativeSide) => ({
  publication: native.publication,
  view: native.view ?? 'timeline',
  subscriber: native.subscriber,
  stories: native.stories,
  more: native.more ?? false,
  loadingMore: false,
  saved: new Set(native.saved),
  read: new Set(native.read ?? []),
  followed: native.followed ?? {},
  playing: undefined as string | undefined,
  editions: native.editions ?? [],
  downloads: {},
  strings: native.strings ?? {},
  adTargeting: native.adTargeting ?? {},
  isReady: false,
})
