export const SHARED_MODULES = [
  'vue',
  '@curlytail/core',
  '@curlytail/core/editing',
  '@curlytail/core/layout',
  '@curlytail/core/icon',
  '@curlytail/core/extensions',
] as const

export type SharedModule = (typeof SHARED_MODULES)[number]

export const SHARED_KEY = '__curlytail'
