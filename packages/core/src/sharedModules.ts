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
  '@curlytail/core/starter',
  '@curlytail/core/element',
] as const

export type SharedModule = (typeof SHARED_MODULES)[number]

export const SHARED_KEY = '__curlytail'
