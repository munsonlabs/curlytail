import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

/** Which addresses the AI's server will fetch: public ones only, so a request can't be turned on this machine or its network. */

const NOT_PUBLIC_V4 = [
  '0.0.0.0/8', // this network
  '10.0.0.0/8', // private
  '100.64.0.0/10', // shared by a carrier
  '127.0.0.0/8', // this machine
  '169.254.0.0/16', // link-local, a cloud's metadata among it
  '172.16.0.0/12', // private
  '192.0.0.0/24', // protocol assignments
  '192.0.2.0/24', // documentation
  '192.168.0.0/16', // private
  '198.18.0.0/15', // benchmarking
  '198.51.100.0/24', // documentation
  '203.0.113.0/24', // documentation
  '224.0.0.0/4', // multicast
  '240.0.0.0/4', // reserved, broadcast among it
]

const v4Number = (address: string) => address.split('.').reduce((sum, part) => sum * 256 + Number(part), 0)

/** Whether an IPv4 address is in `range` (`10.0.0.0/8`). */
function inRange(address: string, range: string): boolean {
  const [base, bits] = range.split('/')
  const size = 2 ** (32 - Number(bits))
  return Math.floor(v4Number(address) / size) === Math.floor(v4Number(base) / size)
}

const isPrivateV4 = (address: string) => NOT_PUBLIC_V4.some((range) => inRange(address, range))

/** An IPv6 address's eight groups as numbers, `::` filled in and an IPv4 tail (`::ffff:127.0.0.1`) read as two. */
function v6Groups(address: string): number[] {
  const tail = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(address)
  const hex = tail ? `${tail[1]}${Math.floor(v4Number(tail[2]) / 65536).toString(16)}:${(v4Number(tail[2]) % 65536).toString(16)}` : address
  const [head, rest] = hex.split('::')
  const before = head ? head.split(':') : []
  const after = rest ? rest.split(':') : []
  const filled = rest === undefined ? before : [...before, ...Array<string>(8 - before.length - after.length).fill('0'), ...after]
  return filled.map((group) => parseInt(group, 16))
}

const embeddedV4 = (groups: number[]) => [groups[6] >> 8, groups[6] & 255, groups[7] >> 8, groups[7] & 255].join('.')

/** IPv4 inside IPv6: mapped (`::ffff:0:0/96`) or translated (`64:ff9b::/96`), so as public as the IPv4 address is. */
const carriesV4 = (groups: number[]) =>
  groups.slice(0, 5).every((group) => group === 0)
    ? groups[5] === 0xffff
    : groups[0] === 0x64 && groups[1] === 0xff9b && groups.slice(2, 6).every((group) => group === 0)

function isPrivateV6(address: string): boolean {
  const groups = v6Groups(address.toLowerCase())
  if (carriesV4(groups)) return isPrivateV4(embeddedV4(groups))
  const [first, second] = groups
  const unspecifiedOrLoopback = groups.slice(0, 7).every((group) => group === 0) && groups[7] <= 1
  const uniqueLocal = (first & 0xfe00) === 0xfc00
  const linkLocal = (first & 0xffc0) === 0xfe80
  const multicast = (first & 0xff00) === 0xff00
  const documentation = first === 0x2001 && second === 0xdb8
  return unspecifiedOrLoopback || uniqueLocal || linkLocal || multicast || documentation
}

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
