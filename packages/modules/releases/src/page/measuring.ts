import { PART_WIDTHS_MESSAGE, type PartWidths } from '@curlytail/sdk/api'

// The widgets drawn in the page's parts, a part's own and those inside it.
const DRAWN = '[data-part][data-widget], [data-part] [data-widget]'

// Said once a frame at most, and only when they've changed.
export function reportWidths(library: string, parent: Window) {
  let said = ''
  let asked = false
  const resized = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(schedule)
  const redrawn = new MutationObserver(schedule)

  function measure() {
    asked = false
    const widths: PartWidths['widths'] = {}
    for (const element of document.querySelectorAll<HTMLElement>(DRAWN)) {
      resized?.observe(element)
      const width = Math.round(element.getBoundingClientRect().width)
      const seen = (widths[element.dataset.widget!] ??= [])
      if (width && !seen.includes(width)) seen.push(width)
    }
    const message = JSON.stringify(widths)
    if (message === said) return
    said = message
    parent.postMessage({ type: PART_WIDTHS_MESSAGE, library, widths }, '*')
  }
  function schedule() {
    if (asked) return
    asked = true
    requestAnimationFrame(measure)
  }

  redrawn.observe(document.body, { childList: true, subtree: true })
  schedule()
  return () => {
    resized?.disconnect()
    redrawn.disconnect()
  }
}
