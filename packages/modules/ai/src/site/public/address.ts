import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { isPrivateV4, isPrivateV6 } from '@curlytail/sdk/addresses'

/** Which addresses the AI's server will fetch: public ones only, so a request can't be turned on this machine or its network. */

/** Whether an IP address isn't a host on the public internet. */
export const isPrivateAddress = (address: string): boolean => (isIP(address) === 6 ? isPrivateV6(address) : isPrivateV4(address))

/** Refuses an address that isn't http(s) on the public internet: this machine, or its network. */
export async function assertPublic(url: URL): Promise<void> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`Only http and https addresses: not ${url.protocol}`)
  const addresses = await lookup(url.hostname.replace(/^\[|\]$/g, ''), { all: true })
  if (addresses.some(({ address }) => isPrivateAddress(address))) throw new Error(`${url.hostname} isn't on the public internet.`)
}

const known = new Map<string, Promise<boolean>>()

/** Whether a host is on the public internet, remembered: a page asks the same few hosts for everything. */
export function isPublicHost(hostname: string): Promise<boolean> {
  let isPublic = known.get(hostname)
  if (!isPublic) {
    isPublic = assertPublic(new URL(`http://${hostname}`)).then(
      () => true,
      () => false,
    )
    known.set(hostname, isPublic)
  }
  return isPublic
}
