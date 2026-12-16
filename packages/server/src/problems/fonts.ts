import { isObject, isWebAddress } from './values'

// Its faces are the store's to check, against the files it keeps.
export function fontsProblem(fonts: unknown): string | undefined {
  if (!isObject(fonts)) return 'Send { fonts: { url, faces } }.'
  if (fonts.url !== undefined && fonts.url !== '' && !isWebAddress(fonts.url)) return 'The fonts’ stylesheet’s address is an http(s) one.'
}
