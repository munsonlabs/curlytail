import { computed, inject, provide, type InjectionKey } from 'vue'
import type { BaseFormFieldContext, BaseSize } from '../types/base'

const FORM_FIELD: InjectionKey<BaseFormFieldContext> = Symbol('pegboard form field')

/**
 * Makes the caller a form field (as `BaseFormField` is) to the controls inside it: their `id`, the ids of what describes
 * them, whether they're invalid, and their size.
 */
export const provideFormField = (field: BaseFormFieldContext) => provide(FORM_FIELD, field)

/**
 * The form field a control is in (`BaseFormField`'s, or an app's own with `provideFormField`), for an app's own control
 * to join it as the base fields do: `id` on its input, `aria-describedby`, `aria-invalid`, and its size. `undefined`
 * outside one.
 */
export const useFormField = () => inject(FORM_FIELD, undefined)

/** A field's size: its own, or else the form field's it's in. */
export function useFieldSize(own: () => BaseSize | undefined) {
  const field = useFormField()
  return computed(() => own() ?? field?.size.value ?? 'md')
}
