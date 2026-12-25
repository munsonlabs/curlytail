import { computed } from 'vue'
import type { Ref } from 'vue'
import { matchVariant } from '../definitions/variantRules'
import { applyVariant, BASE_VARIANT, findVariant, variantIds } from '../definitions/variants'
import { resolveScheme, themeForScheme, usePreferredScheme } from '../theme/scheme'
import { themeVars } from '../theme/themeVars'
import { widgetVars } from '../theme/tokens'
import type { Definition, Kit, Scheme, SchemePreference, ValueReader } from '../types'
import { useWidth } from './useWidth'

export function useWidgetScheme(preference: () => SchemePreference) {
  const device = usePreferredScheme()
  return computed(() => resolveScheme(preference(), device.value))
}

interface Looking {
  variant?: string
  theme?: string
}

interface LookOf {
  kit: Readonly<Ref<Kit>>
  drawn: Readonly<Ref<Definition | undefined>>
  scheme: Readonly<Ref<Scheme>>
  element: Readonly<Ref<HTMLElement | undefined>>
  readValue: ValueReader
}

export function useWidgetLook(props: Looking, { kit, drawn, scheme, element, readValue }: LookOf) {
  const width = useWidth(element)

  // Pinned, one id or one of each group's; those the widget hasn't got left out, so an app can pin one name across
  // widgets that may lack it, and none left falling back to the rules.
  const active = computed(() => {
    const shown = drawn.value
    if (!shown || props.variant === BASE_VARIANT) return BASE_VARIANT
    const pinned = variantIds(props.variant).filter((id) => findVariant(shown, id))
    if (pinned.length) return pinned.join(' ')
    return matchVariant(shown, { width: width.value, scheme: scheme.value, readValue }) ?? BASE_VARIANT
  })

  const resolved = computed(() => drawn.value && applyVariant(drawn.value, active.value))
  const theme = computed(() => themeForScheme(kit.value, props.theme, scheme.value))
  // Last wins: the kit's own tokens' defaults and its theme, then the widget's vars, which applyVariant put the variant's over.
  const vars = computed(() => ({ ...themeVars(kit.value, theme.value, scheme.value), ...widgetVars(resolved.value?.vars) }))

  return { active, resolved, theme, vars }
}
