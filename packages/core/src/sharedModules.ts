export const SHARED_MODULES = [
  'vue',
  '@curlytail/core',
  '@curlytail/core/editing',
  '@curlytail/core/definitions',
  '@curlytail/core/layout',
  '@curlytail/core/icon',
  '@curlytail/core/extensions',
  '@curlytail/core/video',
  '@curlytail/core/embeds',
  '@curlytail/core/forms',
  '@curlytail/core/carousel',
  '@curlytail/core/starter',
  '@curlytail/core/element',
] as const

export type SharedModule = (typeof SHARED_MODULES)[number]

// Each draws with one of core's optional peers, which an app drawing none of its blocks hasn't installed.
export const OPTIONAL_MODULES = ['@curlytail/core/icon', '@curlytail/core/video'] as const

export type OptionalModule = (typeof OPTIONAL_MODULES)[number]

export const SHARED_KEY = '__curlytail'
