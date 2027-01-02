import { computed, ref, shallowRef } from 'vue'
import type { Ref } from 'vue'
import type { Definition, SchemePreference, Variant } from '@curlytail/core'
import { matchDefinition } from '@curlytail/core/definitions'
import { usePageScheme, useZoom } from '@curlytail/pegboard'
import type { FrameMode } from './options'
import { previewFrames } from './previewFrames'
import { variantWidth } from './variantWidth'
import type { VariantChoice } from '../types'

interface PreviewOf {
  selected: Ref<Definition | undefined>
  samples: Ref<readonly unknown[]>
  variant: Ref<VariantChoice>
  pinnedVariant: () => Variant | undefined
}

export function usePreview({ selected, samples, variant, pinnedVariant }: PreviewOf) {
  const width = ref(360)
  const scheme = ref<SchemePreference>('auto')
  const frameMode = ref<FrameMode>('one')
  const focusedSample = shallowRef<unknown>()
  const drawnWith = ref<Record<string, string>>({})
  const pageScheme = usePageScheme()
  const { zoom, scale, fitScale, menu: zoomMenu, shortcuts: zoomShortcuts } = useZoom()

  const previews = computed(() => {
    if (!selected.value) return []
    if (selected.value.kind === 'component') return samples.value.length ? samples.value : [{}]
    return samples.value.filter((data) => matchDefinition(data, [selected.value!]))
  })
  const sample = computed(() => (previews.value.includes(focusedSample.value) ? focusedSample.value : previews.value[0]))
  const drawnWidth = computed(() => variantWidth(pinnedVariant(), width.value))

  const focusSample = (data: unknown) => (focusedSample.value = data)
  const frames = computed(() =>
    previewFrames({
      mode: frameMode.value,
      selected: selected.value,
      samples: samples.value,
      previews: previews.value,
      sample: sample.value,
      width: drawnWidth.value,
      scheme: scheme.value === 'auto' ? pageScheme.value : scheme.value,
      variant: variant.value === 'auto' || variant.value === 'follow' ? undefined : variant.value,
      focusSample,
      focusWidth: (next) => (width.value = next),
      focusScheme: (next) => (scheme.value = next),
      focusVariant: (id) => (variant.value = id),
    }),
  )

  return { width, scheme, frameMode, previews, sample, focusSample, frames, drawnWith, zoom, scale, fitScale, zoomMenu, zoomShortcuts }
}
