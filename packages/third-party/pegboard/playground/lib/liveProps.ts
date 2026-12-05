import { computed, ref, watch, type Component } from 'vue'
import * as pegboard from '@munsonlabs/pegboard'
import { referenceFor, type ComponentReference } from './api'
import { controlsFor, givenValues, markupFor, startingValues, type Controls } from './controls'

/**
 * The live instance of a part's Props mode: the values its controls set, the part drawn with them, and the markup that
 * draws it. The stage, the Props tab and the Code tab share one, so they all show the same instance.
 */
export function useLiveProps(controls: () => Controls | undefined) {
  const part = computed(() => {
    const given = controls()
    return given ? (referenceFor([given.of])[0] as ComponentReference) : undefined
  })
  const starting = () => (part.value ? startingValues(part.value, controls()) : {})
  const values = ref<Record<string, unknown>>(starting())
  const reset = () => (values.value = starting())
  watch(controls, reset)

  const fields = computed(() => (part.value ? controlsFor(part.value, controls()) : []))
  const component = computed(() => {
    const given = controls()
    return given ? ((pegboard as Record<string, unknown>)[given.of] as Component) : undefined
  })
  const bound = computed(() => ({
    ...(part.value ? givenValues(part.value, values.value) : {}),
    'onUpdate:modelValue': (next: unknown) => (values.value.modelValue = next),
  }))
  // An emptied field and one never set are the same: neither gives the part anything.
  const written = (value: unknown) => JSON.stringify(value === '' ? undefined : value)
  const changed = computed(() => {
    const from = starting()
    return fields.value.some((field) => written(values.value[field.prop]) !== written(from[field.prop]))
  })
  const markup = computed(() => (part.value ? markupFor(controls()!.of, part.value, values.value) : ''))

  return { fields, values, component, bound, changed, markup, reset }
}

export type LiveProps = ReturnType<typeof useLiveProps>
