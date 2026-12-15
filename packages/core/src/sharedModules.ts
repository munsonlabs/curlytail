export const SHARED_MODULES = ['vue', '@curlytail/core', '@curlytail/core/editing'] as const

export type SharedModule = (typeof SHARED_MODULES)[number]

export const SHARED_KEY = '__curlytail'
