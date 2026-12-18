// A name in a key: anything but a slash or a backslash, and never . or .., which would climb out of a folder.
const NAME = /^(?!\.\.?$)[^/\\]+$/

/** `key` as it is when it's names joined by `/`; else a programmer's mistake, thrown in a sentence. */
export function checkedKey(key) {
  if (!key.split('/').every((name) => NAME.test(name)))
    throw new Error(`[curlytail] "${key}" isn't a storage key: names joined by /, none empty, none . or .., and no backslash.`)
  return key
}
