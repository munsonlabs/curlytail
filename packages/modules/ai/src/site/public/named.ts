import { isPrivateHost } from '@curlytail/sdk/addresses'

/**
 * Refuses an address that isn't http(s), or whose name is this machine or a private network's, without looking the
 * name up: for a Worker, which has no lookup and whose fetches never reach a private network.
 */
export async function assertPublicName(url: URL): Promise<void> {
  if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error(`Only http and https addresses: not ${url.protocol}`)
  if (isPrivateHost(url.hostname)) throw new Error(`${url.hostname} isn't on the public internet.`)
}
