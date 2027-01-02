export interface Shift {
  value: number
  time: number
  moved: string[]
}

export interface Probed {
  shifts: Shift[]
  lcp?: number
  firstWidget?: number
  firstScreen?: number
  scrollFrom?: number
  skeletonMs: number
  busyMs: number
}

declare global {
  var curlytailBench: Probed
}

// Run in the page before anything of its own, every frame: what shifted, when a widget and a whole first screen were
// drawn, and how long a widget's skeleton, and more stories coming, were on screen once scrolling began. Playwright sends it as its source.
export function probe() {
  const found: Probed = { shifts: [], skeletonMs: 0, busyMs: 0 }
  globalThis.curlytailBench = found
  // What moved, named as its nearest widget or class, so a shift can be traced to what caused it.
  const named = (node: Node | null): string => {
    const element = node instanceof Element ? node : node?.parentElement
    const widget = element?.closest('[data-widget]')?.getAttribute('data-widget')
    return widget ? `widget ${widget}` : element ? `${element.localName}.${[...element.classList].join('.')}` : '?'
  }
  type LayoutShift = PerformanceEntry & { value: number; hadRecentInput: boolean; sources: { node: Node | null }[] }
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries() as LayoutShift[])
      if (!entry.hadRecentInput)
        found.shifts.push({ value: entry.value, time: entry.startTime, moved: entry.sources.map((source) => named(source.node)) })
  }).observe({ type: 'layout-shift', buffered: true })
  new PerformanceObserver((list) => (found.lcp = list.getEntries().at(-1)?.startTime)).observe({ type: 'largest-contentful-paint', buffered: true })

  const onScreen = (element: Element) => {
    const box = element.getBoundingClientRect()
    return box.width > 0 && box.bottom > 0 && box.top < innerHeight
  }
  let before = performance.now()
  const frame = (now: number) => {
    // A widget's skeleton stands for one story; anything busy (more stories coming) for what isn't there yet.
    const skeleton = [...document.querySelectorAll('[data-skeleton]')].some((each) => onScreen(each) && !each.closest('[aria-busy="true"]'))
    const busy = [...document.querySelectorAll('[aria-busy="true"]')].some(onScreen)
    const widget = [...document.querySelectorAll('[data-widget]')].some(onScreen)
    if (found.firstWidget === undefined && widget) found.firstWidget = now
    if (found.firstScreen === undefined && widget && !skeleton && !busy) found.firstScreen = now
    if (found.scrollFrom !== undefined && skeleton) found.skeletonMs += now - before
    if (found.scrollFrom !== undefined && busy) found.busyMs += now - before
    before = now
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
