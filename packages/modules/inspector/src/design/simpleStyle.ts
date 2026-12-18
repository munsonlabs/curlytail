import { tokens } from '@curlytail/core'
import type { BlockSpec, Kit } from '@curlytail/core'

export interface SimpleStep {
  label: string
  value: string
}

export interface SimpleControl {
  label: string
  property: string
  // Only for a block that draws words itself: a container's come from what's in it.
  text?: boolean
}

export interface StepControl extends SimpleControl {
  steps: SimpleStep[]
}

const SCALES: (SimpleControl & { prefix: string; first?: SimpleStep })[] = [
  { label: 'Text size', property: 'font-size', prefix: 'text-', text: true },
  { label: 'Weight', property: 'font-weight', prefix: 'weight-', text: true, first: { label: 'Regular', value: '400' } },
  { label: 'Corners', property: 'border-radius', prefix: 'radius-' },
  { label: 'Shadow', property: 'box-shadow', prefix: 'shadow-' },
]

export const COLOUR_CONTROLS: SimpleControl[] = [
  { label: 'Text colour', property: 'color', text: true },
  { label: 'Fill', property: 'background' },
]

const STEP_LABELS: Record<string, string> = { sm: 'S', md: 'M', lg: 'L', none: 'None', full: 'Round' }

function stepLabel(suffix: string): string {
  if (STEP_LABELS[suffix]) return STEP_LABELS[suffix]
  if (/^\d*x[sl]$/.test(suffix)) return suffix.toUpperCase()
  return suffix.charAt(0).toUpperCase() + suffix.slice(1)
}

// Curlytail's steps, then the kit's own along the same scale (`text-3xl`), in the order they're declared.
function stepsOf(prefix: string, kit: Kit | undefined): SimpleStep[] {
  const names = [...new Set([...tokens, ...(kit?.tokens ?? [])].map((token) => token.name))]
  return names
    .filter((name) => name.startsWith(prefix) && /^[a-z0-9]+$/.test(name.slice(prefix.length)))
    .map((name) => ({ label: stepLabel(name.slice(prefix.length)), value: `var(--w-${name})` }))
}

const forBlock = <Control extends SimpleControl>(controls: Control[], spec: BlockSpec | undefined) =>
  controls.filter((control) => !control.text || !spec?.container)

export interface SimpleOffer {
  // The props it shows, when the block says (`inspector.simple.props`); else Content picks them.
  props?: readonly string[]
  colours: SimpleControl[]
  steps: StepControl[]
  spacing: boolean
}

// What Simple offers on each of Curlytail's own blocks: kept here, not in core, so readers never download it.
const BUILT_IN: Record<string, NonNullable<NonNullable<BlockSpec['inspector']>['simple']>> = {
  Avatar: { props: ['src', 'name'], style: [] },
  Badge: { props: ['text', 'tone'], style: ['color', 'background', 'border-radius'] },
  Box: { props: [], style: ['background', 'border-radius', 'box-shadow', 'spacing'] },
  Button: { props: ['label', 'variant'], style: ['color', 'background', 'border-radius'] },
  Card: { props: [], style: ['background', 'border-radius', 'box-shadow', 'spacing'] },
  Carousel: { props: [], style: ['background', 'spacing'] },
  Divider: { props: [], style: ['background', 'spacing'] },
  Grid: { props: [], style: ['background', 'spacing'] },
  Image: { props: ['src', 'alt', 'ratio'], style: ['border-radius'] },
  Link: { props: ['text'], style: ['color', 'font-size', 'font-weight'] },
  Progress: { props: ['label', 'tone'], style: [] },
  Rating: { props: [], style: ['color'] },
  Repeat: { props: [], style: ['background', 'spacing'] },
  Spacer: { props: ['size'], style: [] },
  Stack: { props: [], style: ['background', 'border-radius', 'spacing'] },
  Text: { props: ['text', 'variant'], style: ['color', 'font-size', 'font-weight'] },
  Time: { style: ['color', 'font-size', 'font-weight'] },
  Widget: { props: [], style: ['spacing'] },
}

// What the block says Simple offers on it (`inspector.simple`, a built-in's here), else every control that suits it and the box.
export function simpleOffer(spec: BlockSpec | undefined, kit?: Kit): SimpleOffer {
  const offered = spec?.inspector?.simple ?? (spec ? BUILT_IN[spec.type] : undefined)
  const steps = SCALES.map(({ prefix, first, ...control }) => ({ ...control, steps: [...(first ? [first] : []), ...stepsOf(prefix, kit)] })).filter(
    (control) => control.steps.length > 1,
  )
  if (!offered?.style) return { props: offered?.props, colours: forBlock(COLOUR_CONTROLS, spec), steps: forBlock(steps, spec), spacing: true }
  const style: readonly string[] = offered.style
  const picked = <Control extends SimpleControl>(controls: Control[]) => controls.filter((control) => style.includes(control.property))
  return { props: offered.props, colours: picked(COLOUR_CONTROLS), steps: picked(steps), spacing: style.includes('spacing') }
}

// A value set some other way (`13px`) is none of the steps.
export const stepValue = (control: StepControl, value: string | number | undefined): string =>
  control.steps.find((step) => step.value === String(value ?? '').trim())?.value ?? ''
