import type { Definition, Scheme } from '@curlytail/core'
import { describeSample } from './describeSample'
import { edgeCases } from './edgeCases'
import type { FrameMode } from './options'
import { WIDTHS } from './options'
import type { Frame } from '../types'

export interface FramesFrom {
  mode: FrameMode
  selected: Definition | undefined
  samples: readonly unknown[]
  previews: readonly unknown[]
  sample: unknown
  width: number
  scheme: Scheme
  variant: string | undefined
  focusSample: (data: unknown) => void
  focusWidth: (width: number) => void
  focusScheme: (scheme: Scheme) => void
}

type FrameChange = Pick<Frame, 'key' | 'label' | 'icon' | 'focused' | 'focus'> & Partial<Pick<Frame, 'width' | 'scheme' | 'data'>>

function framesOf(from: FramesFrom): FrameChange[] {
  const { mode, previews, sample, samples, width, scheme } = from
  if (mode === 'edges')
    return edgeCases(sample, from.selected).map((edge) => ({
      key: `edge-${edge.key}`,
      label: edge.label,
      icon: edge.icon,
      data: edge.data,
      focused: edge.key === 'as-is',
      focus: () => {},
    }))
  if (mode === 'widths')
    return WIDTHS.map((each) => ({
      key: `width-${each.value}`,
      label: `${each.label} · ${each.value}px`,
      icon: each.icon,
      width: each.value,
      focused: each.value === width,
      focus: () => from.focusWidth(each.value),
    }))
  if (mode === 'schemes')
    return (['light', 'dark'] as const).map((each) => ({
      key: `scheme-${each}`,
      label: each === 'light' ? 'Light' : 'Dark',
      icon: each === 'light' ? 'i-lucide-sun' : 'i-lucide-moon',
      scheme: each,
      focused: each === scheme,
      focus: () => from.focusScheme(each),
    }))
  if (mode === 'one')
    return [
      {
        key: 'one',
        label: describeSample(sample, samples.indexOf(sample)),
        icon: 'i-lucide-database',
        focused: true,
        focus: () => {},
      },
    ]
  return previews.map((data) => ({
    key: `sample-${samples.indexOf(data)}`,
    label: describeSample(data, samples.indexOf(data)),
    icon: 'i-lucide-database',
    data,
    focused: data === sample,
    focus: () => from.focusSample(data),
  }))
}

export function previewFrames(from: FramesFrom): Frame[] {
  if (!from.previews.length) return []
  const frames = framesOf(from).map((frame): Frame => ({
    width: from.width,
    scheme: from.scheme,
    data: from.sample,
    variant: from.variant,
    ...frame,
  }))
  return frames.some((frame) => frame.focused) ? frames : frames.map((frame, at) => ({ ...frame, focused: at === 0 }))
}
