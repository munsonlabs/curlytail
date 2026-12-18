import { type Component, type Ref, computed, watch } from 'vue'
import CurlytailPaw from '../components/CurlytailPaw.vue'
import { svgMark } from '../components/svgMark'
import type { Branding, BrandingParts, HostApp } from '@curlytail/editor/host'
import { markSvg, rememberMark, rememberedMark } from './brandingMark'

export function useBranding(
  settings: Record<string, unknown>,
  app: Ref<HostApp | undefined>,
  given: { name?: string; mark?: Component; paw?: Component },
  { settingsRead, appSettled }: { settingsRead: Ref<boolean>; appSettled: Ref<boolean> },
): Branding {
  const own = computed(() => (settings.branding ?? {}) as BrandingParts)
  const fromApp = computed(() => (app.value?.branding ?? {}) as BrandingParts)
  // One component per SVG, so a mark isn't drawn again when the one remembered turns out to be the same.
  const components = new Map<string, Component>()
  const componentFor = (svg: string, name: string) => {
    if (!components.has(svg)) components.set(svg, svgMark(svg, name))
    return components.get(svg)!
  }

  // What the studio's given beats its app's: the app's mark is only for a studio given none. Curlytail's own logo is
  // AppMark's to draw where none is given; its paw, drawn wherever a page puts one, is the last word here.
  function brandingMark(key: 'logo' | 'paw', name: string, given: Component | undefined, curlytails?: Component) {
    const remembered = rememberedMark(key)
    const reading = computed(() =>
      markSvg({
        fromSettings: own.value[key],
        fromApp: given ? undefined : fromApp.value[key],
        settingsRead: settingsRead.value,
        appSettled: !!given || appSettled.value,
        remembered,
      }),
    )
    watch(reading, ({ svg, known }) => known && rememberMark(key, svg), { immediate: true })
    return computed(() => {
      const { svg, known } = reading.value
      if (svg) return componentFor(svg, name)
      return known ? (given ?? curlytails) : null
    })
  }

  return {
    name: computed(() => own.value.name || given.name || fromApp.value.name || 'Curlytail'),
    mark: brandingMark('logo', 'StudioMark', given.mark),
    paw: brandingMark('paw', 'StudioPaw', given.paw, CurlytailPaw),
    accent: computed(() => own.value.accent || undefined),
    welcome: computed(() => ({ heading: own.value.heading ?? '', line: own.value.line ?? '' })),
    appBranding: fromApp,
  }
}
