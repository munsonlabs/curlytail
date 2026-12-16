import { shallowRef, toRaw, watch } from 'vue'
import type { Ref } from 'vue'

export function useModel<Value>(read: () => Value, tell: (next: Value) => void): [Ref<Value>, (next: Value) => void] {
  const value = shallowRef(read()) as Ref<Value>
  const set = (next: Value) => {
    value.value = next
    tell(next)
  }
  watch(read, (next) => {
    if (toRaw(next) !== toRaw(value.value)) value.value = next
  })
  return [value, set]
}
