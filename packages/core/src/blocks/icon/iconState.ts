import { computed } from 'vue'
import { isStyleValue } from '../../definitions/styles'
import { useRenderer } from '../../render/renderer'
import type { PropSpec } from '../../types'
import { toText } from '../builtin/shared'
import { iconLibraryFor } from './iconLibrary'

export const ICON_STATE_PROPS = {
  library: { type: 'string', format: 'icon-set', default: '' },
  // Null till it's set or bound: only a button that toggles says whether it's pressed.
  active: { type: 'boolean', default: null, accepts: ['boolean'] },
  activeName: { type: 'string', format: 'icon', default: '', accepts: ['string'] },
  activeLabel: { type: 'string', default: '' },
  activeFill: { type: 'string', default: '' },
} satisfies Record<string, PropSpec>

interface IconProps {
  name?: unknown
  library?: unknown
  label?: unknown
  active?: unknown
  activeName?: unknown
  activeLabel?: unknown
  activeFill?: unknown
}

// What an icon draws while it's active or not: its name, its label, and a fill for an outline icon; from its own set or the kit's.
export function useIconState(props: IconProps) {
  const { kit } = useRenderer()
  const active = computed(() => !!props.active)
  const now = (whileActive: unknown, otherwise: unknown) => toText((active.value && whileActive) || otherwise)
  return {
    active,
    library: computed(() => iconLibraryFor(kit(), toText(props.library))),
    name: computed(() => now(props.activeName, props.name)),
    label: computed(() => now(props.activeLabel, props.label)),
    fill: computed(() => (active.value && isStyleValue(props.activeFill) ? String(props.activeFill) : undefined)),
  }
}
