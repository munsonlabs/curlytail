import type { SafeAreaMessage } from '@curlytail/sdk/api'

const SIDES = ['top', 'right', 'bottom', 'left'] as const

/** Whether the page's viewport meta says it's drawn edge to edge, as an app shows it behind the status bar and island. */
export const covers = () => /viewport-fit\s*=\s*cover/.test(document.querySelector<HTMLMetaElement>('meta[name="viewport"]')?.content ?? '')

/** The device's safe area, as CSS a page reads (`--curlytail-safe-area-top`, falling back to `env()` in an app). */
export function applySafeArea(root: HTMLElement, area: SafeAreaMessage) {
  for (const side of SIDES) root.style.setProperty(`--curlytail-safe-area-${side}`, `${area[side]}px`)
}

export const clearSafeArea = (root: HTMLElement) => SIDES.forEach((side) => root.style.removeProperty(`--curlytail-safe-area-${side}`))
