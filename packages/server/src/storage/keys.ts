const NAME = /^(?!\.\.?$)[^/\\]+$/

export function checkedKey(key: string): string {
  if (!key.split('/').every((name) => NAME.test(name)))
    throw new Error(`[curlytail] "${key}" isn't a storage key: names joined by /, none empty, none . or .., and no backslash.`)
  return key
}

export const checkedFolder = (folder: string) => (folder === '' ? folder : checkedKey(folder))

export const keysUnder = (folder: string) => (folder === '' ? '' : `${checkedKey(folder)}/`)
