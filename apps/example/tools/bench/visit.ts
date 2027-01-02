import type { Browser, CDPSession, Page } from 'playwright'
import { layoutShift, requestsInARow } from './measures.ts'
import type { Request } from './measures.ts'
import type { Probed } from './probe.ts'
import { probe } from './probe.ts'

export interface Network {
  latency: number
  downloadThroughput: number
  uploadThroughput: number
  cpu: number
}

export interface Visit {
  firstWidget: number
  firstScreen: number
  lcp: number
  shift: number
  inARow: number
  requests: number
  kilobytes: number
  checker: number
}

export interface Scroll {
  shift: number
  skeletonMs: number
  busyMs: number
}

// After the first screen is drawn, long enough for a fetch's answer and the pictures to land and move what they move.
const SETTLING_MS = 3000
const SCROLLS = 12
const SCROLL_PAUSE_MS = 250

// Each request that went over the network, from when it's asked to when its last byte is in, in ms from the visit's
// start. One the browser answered from its cache waited on nothing.
function requestsOf(cdp: CDPSession) {
  const asked = new Map<string, { url: string; start: number }>()
  const fromCache = new Set<string>()
  const answered: Request[] = []
  let zero: number | undefined
  cdp.on('Network.requestServedFromCache', ({ requestId }) => fromCache.add(requestId))
  cdp.on('Network.responseReceived', ({ requestId, response }) => {
    if (response.fromDiskCache || response.fromPrefetchCache) fromCache.add(requestId)
  })
  cdp.on('Network.requestWillBeSent', ({ requestId, request, timestamp }) => {
    zero ??= timestamp
    asked.set(requestId, { url: request.url, start: (timestamp - zero!) * 1000 })
  })
  cdp.on('Network.loadingFinished', ({ requestId, timestamp, encodedDataLength }) => {
    const request = asked.get(requestId)
    if (request && zero !== undefined && !fromCache.has(requestId))
      answered.push({ ...request, end: (timestamp - zero) * 1000, bytes: encodedDataLength })
  })
  return answered
}

async function visit(page: Page, cdp: CDPSession, address: string): Promise<{ visit: Visit; probed: Probed; requests: Request[] }> {
  const heard = requestsOf(cdp)
  await page.goto(address)
  await page.waitForFunction(() => globalThis.curlytailBench?.firstScreen !== undefined, null, { timeout: 60_000 })
  await page.waitForTimeout(SETTLING_MS)
  const probed = await page.evaluate(() => globalThis.curlytailBench)
  // The session goes on hearing what the scroll asks for, which isn't this visit's.
  const requests = [...heard]
  const beforeFirstScreen = requests.filter((request) => request.end <= probed.firstScreen!)
  return {
    probed,
    requests,
    visit: {
      firstWidget: probed.firstWidget!,
      firstScreen: probed.firstScreen!,
      lcp: probed.lcp ?? 0,
      shift: layoutShift(probed.shifts),
      inARow: requestsInARow(beforeFirstScreen),
      requests: beforeFirstScreen.length,
      kilobytes: beforeFirstScreen.reduce((sum, request) => sum + request.bytes, 0) / 1024,
      checker: requests.some((request) => /\/checker-[\w-]+\.js$/.test(request.url)) ? 1 : 0,
    },
  }
}

async function scroll(page: Page): Promise<Scroll> {
  await page.evaluate(() => (globalThis.curlytailBench.scrollFrom = performance.now()))
  for (let step = 0; step < SCROLLS; step++) {
    await page.evaluate(() => scrollBy(0, innerHeight * 0.9))
    await page.waitForTimeout(SCROLL_PAUSE_MS)
  }
  await page.waitForTimeout(SETTLING_MS)
  const probed = await page.evaluate(() => globalThis.curlytailBench)
  return {
    shift: layoutShift(probed.shifts.filter((shift) => shift.time >= probed.scrollFrom!)),
    skeletonMs: probed.skeletonMs,
    busyMs: probed.busyMs,
  }
}

async function throttled(page: Page, network: Network): Promise<CDPSession> {
  const cdp = await page.context().newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', { offline: false, ...network })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: network.cpu })
  return cdp
}

export async function aReader(browser: Browser, address: string, network: Network) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
  await context.addInitScript(probe)
  const page = await context.newPage()
  const cold = await visit(page, await throttled(page, network), address)
  const scrolled = await scroll(page)
  const warm = await visit(page, await throttled(page, network), address)
  await context.close()
  return { found: { cold: cold.visit, warm: warm.visit, scroll: scrolled }, waterfall: { cold, warm } }
}
