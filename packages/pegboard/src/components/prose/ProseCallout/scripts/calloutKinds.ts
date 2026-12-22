import type { BaseColour } from '../../../../types/base'
import type { ProseCalloutKind } from '../../../../types/prose'
import type { Labels } from '../../../../types/labels'

/** How each kind of callout looks: `BaseAlert`'s colour, its icon, and the label a screen reader names it by. */
export const CALLOUT_KINDS: Record<ProseCalloutKind, { color: BaseColour; icon: string; label: keyof Labels }> = {
  note: { color: 'info', icon: 'i-lucide-info', label: 'proseCalloutNote' },
  tip: { color: 'success', icon: 'i-lucide-lightbulb', label: 'proseCalloutTip' },
  warning: { color: 'warning', icon: 'i-lucide-triangle-alert', label: 'proseCalloutWarning' },
  danger: { color: 'error', icon: 'i-lucide-octagon-alert', label: 'proseCalloutDanger' },
}
