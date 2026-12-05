import { shallowRef } from 'vue'

/**
 * What opened a sheet, so closing it gives the focus back there, as a menu's trigger gets it back: a tap in Safari
 * never focused it. `remember` is the trigger's click; `returnFocus` the sheet content's `closeAutoFocus`.
 */
export function useSheetTrigger() {
  const trigger = shallowRef<HTMLElement>()
  const remember = (event: Event) => (trigger.value = event.currentTarget as HTMLElement)
  function returnFocus(event: Event) {
    if (!trigger.value?.isConnected) return
    event.preventDefault()
    trigger.value.focus()
  }
  return { trigger, remember, returnFocus }
}
