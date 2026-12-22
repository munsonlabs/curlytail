import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'
import { isPrivateV4, isPrivateV6 } from '@curlytail/sdk/addresses'

/** Which addresses the AI's server will fetch: public ones only, so a request can't be turned on this machine or its network. */

/** Whether an IP address isn't a host on the public internet. */
export const isPrivateAddress = (address: string): boolean => (isIP(address) === 6 ? isPrivateV6(address) : isPrivateV4(address))

/** The addresses a host name looks up to, refused when any of them isn't on the public internet. */
export async function publicAddresses(hostname: string): Promise<string[]> {
  const found = await lookup(hostname.replace(/^\[|\]$/g, ''), { all: true })
  if (found.some(({ address }) => isPrivateAddress(address))) throw new Error(`${hostname} isn't on the public internet.`)
  return found.map(({ address }) => address)
}

/** Refuses an address that isn't http(s) on the public internet: this machine, or its network. */
export async function assertPublic(url: URL): Promise<void> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`Only http and https addresses: not ${url.protocol}`)
  await publicAddresses(url.hostname)
}
