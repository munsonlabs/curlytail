/** What a page shares with code built without it: Vue, and each of Curlytail's entries. Plain, for Node to read too. */
export const SHARED_MODULES = ['vue', '@curlytail/core', '@curlytail/core/editing', '@curlytail/core/layout']

/** Where a page keeps them: `globalThis.__curlytail.load(id)`, a promise of the module. */
export const SHARED_KEY = '__curlytail'
