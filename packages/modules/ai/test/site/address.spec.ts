// @vitest-environment node
import { describe, expect, it } from 'vite-plus/test'
import { assertPublic, isPrivateAddress } from '../../src/site'

describe('which addresses the server will fetch', () => {
  it('takes addresses on the public internet', () => {
    for (const address of ['93.184.216.34', '8.8.8.8', '172.15.0.1', '172.32.0.1', '192.167.1.1', '2606:2800:220:1:248:1893:25c8:1946'])
      expect(isPrivateAddress(address), address).toBe(false)
  })

  it('refuses this machine and its network', () => {
    for (const address of ['127.0.0.1', '0.0.0.0', '10.1.2.3', '172.16.0.1', '172.31.255.255', '192.168.1.1', '169.254.169.254', '100.64.0.1'])
      expect(isPrivateAddress(address), address).toBe(true)
    for (const address of ['::', '::1', 'fc00::1', 'fd12:3456::1', 'fe80::1']) expect(isPrivateAddress(address), address).toBe(true)
  })

  it('refuses addresses that reach no single public host: multicast, broadcast, reserved, benchmarking, documentation', () => {
    for (const address of [
      '224.0.0.1',
      '239.255.255.250',
      '240.0.0.1',
      '255.255.255.255',
      '198.18.0.1',
      '198.19.255.255',
      '192.0.0.1',
      '192.0.2.1',
      '198.51.100.1',
      '203.0.113.1',
    ])
      expect(isPrivateAddress(address), address).toBe(true)
    for (const address of ['ff02::1', '2001:db8::1']) expect(isPrivateAddress(address), address).toBe(true)
  })

  it('reads an IPv4 address inside an IPv6 one: mapped, written either way, and translated', () => {
    for (const address of ['::ffff:127.0.0.1', '::ffff:7f00:1', '::ffff:a00:1', '64:ff9b::7f00:1', '64:ff9b::10.0.0.1'])
      expect(isPrivateAddress(address), address).toBe(true)
    for (const address of ['::ffff:8.8.8.8', '::ffff:808:808', '64:ff9b::808:808']) expect(isPrivateAddress(address), address).toBe(false)
  })

  it('refuses anything but http and https, and a name for this machine', async () => {
    await expect(assertPublic(new URL('file:///etc/passwd'))).rejects.toThrow('Only http and https')
    await expect(assertPublic(new URL('http://127.0.0.1:8080/'))).rejects.toThrow("isn't on the public internet")
    await expect(assertPublic(new URL('http://[::1]/'))).rejects.toThrow("isn't on the public internet")
  })
})
