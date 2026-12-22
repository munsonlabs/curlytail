import { spawn } from 'node:child_process'
import type { OpenTunnelOptions, Tunnel } from '../types'

/** The public address in what cloudflared prints, or nothing: a quick tunnel's is `https://<words>.trycloudflare.com`. */
export const tunnelAddress = (text: string) => text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/)?.[0]

/** How cloudflared is run: the command, and the arguments that come before cloudflared's own. */
interface Runner {
  command: string
  before: string[]
}

/**
 * Cloudflare's `cloudflared`, through npm (the `cloudflared` package fetches its binary the first time it runs), at a
 * version pinned, as what npx fetches runs on this machine.
 */
const BY_NPX: Runner = { command: 'npx', before: ['-y', 'cloudflared@0.9.0'] }
/** How long npx gets on top of `timeout`, for fetching it the first time. */
const FETCHING = 120_000

/** Why a tunnel didn't open; `missing` when there was no such command to run. */
class TunnelFailure extends Error {
  missing: boolean
  constructor(message: string, missing: boolean) {
    super(message)
    this.missing = missing
  }
}

const isMissing = (error: unknown) => error instanceof TunnelFailure && error.missing

/**
 * `url` (`serveLocal`'s, on 127.0.0.1) reachable from the internet, through a Cloudflare quick tunnel: no account, a
 * new random address each time. With `cloudflared` installed it's run as it is; without, through `npx`, which fetches
 * Cloudflare's binary once (`onFetch` hears that it's doing so). Resolves `{ url, close }` once the tunnel has its
 * address, or rejects when it can't start (neither there, no address in `timeout` ms). `close` stops it, as does this
 * process ending; `onStop(code)` hears it stop by itself once it's open.
 */
export async function openTunnel(url: string, { timeout = 30_000, onStop, onFetch }: OpenTunnelOptions = {}): Promise<Tunnel> {
  try {
    return await runTunnel({ command: 'cloudflared', before: [] }, url, { timeout, onStop })
  } catch (error) {
    if (!isMissing(error)) throw error
    onFetch?.()
    try {
      return await runTunnel(BY_NPX, url, { timeout: timeout + FETCHING, onStop })
    } catch (fetching) {
      if (!isMissing(fetching)) throw fetching
      throw new Error(
        "A tunnel needs cloudflared, or Node's npx to fetch it: brew install cloudflared, or see developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads",
      )
    }
  }
}

/** Runs `cloudflared tunnel` by `command`, rejecting with `missing` set when there's no such command to run. */
function runTunnel({ command, before }: Runner, url: string, { timeout, onStop }: { timeout: number; onStop?: OpenTunnelOptions['onStop'] }) {
  return new Promise<Tunnel>((resolve, reject) => {
    const child = spawn(command, [...before, 'tunnel', '--no-autoupdate', '--url', url], { stdio: ['ignore', 'pipe', 'pipe'] })
    const close = () => child.kill()
    process.once('exit', close)
    let said = ''
    let open = false
    const fail = (message: string, missing = false) => {
      clearTimeout(timer)
      close()
      reject(new TunnelFailure(message, missing))
    }
    const timer = setTimeout(() => fail(`cloudflared gave no address in ${timeout / 1000}s:\n${said.trim()}`), timeout)
    const hear = (chunk: string) => {
      said += chunk
      const address = tunnelAddress(said)
      if (!address) return
      clearTimeout(timer)
      open = true
      child.stdout.removeAllListeners('data')
      child.stderr.removeAllListeners('data')
      // Its output isn't read any more: drained, so it never blocks writing it.
      child.stdout.resume()
      child.stderr.resume()
      resolve({ url: address, close })
    }
    child.stdout.setEncoding('utf8').on('data', hear)
    child.stderr.setEncoding('utf8').on('data', hear)
    child.on('error', (error: NodeJS.ErrnoException) =>
      fail(error.code === 'ENOENT' ? `There's no ${command}` : `Couldn't run cloudflared: ${error.message}`, error.code === 'ENOENT'),
    )
    child.on('exit', (code, signal) => {
      if (!open) return fail(`cloudflared stopped (${code}) before it had an address:\n${said.trim()}`)
      if (!signal) onStop?.(code)
    })
  })
}
