import { type Component, type Ref, computed, watch } from 'vue'
import { svgMark } from '@curlytail/editor'
import type { Branding, HostApp } from '@curlytail/editor/host'
import { markSvg, rememberMark, rememberedMark } from './brandingMark'

interface BrandingParts {
  name?: string
  logo?: string
  paw?: string
}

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

  function brandingMark(key: 'logo' | 'paw', name: string, fallback: Component | undefined) {
    const remembered = rememberedMark(key)
    const reading = computed(() =>
      markSvg({
        fromSettings: own.value[key],
        fromApp: fromApp.value[key],
        settingsRead: settingsRead.value,
        appSettled: appSettled.value,
        remembered,
      }),
    )
    watch(reading, ({ svg, known }) => known && rememberMark(key, svg), { immediate: true })
    return computed(() => {
      const { svg, known } = reading.value
      if (svg) return componentFor(svg, name)
      return known ? fallback : null
    })
  }

  return {
    name: computed(() => own.value.name || fromApp.value.name || given.name || 'Curlytail'),
    mark: brandingMark('logo', 'StudioMark', given.mark),
    paw: brandingMark('paw', 'StudioPaw', given.paw),
  }
}
