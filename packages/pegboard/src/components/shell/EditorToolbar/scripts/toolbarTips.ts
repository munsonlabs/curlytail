import { computed, inject, provide, type ComputedRef, type InjectionKey } from 'vue'
import { useDrawnSide } from '../../../../composables/useDrawnSide'
import type { BaseFloating } from '../../../../types/base'

const TIP_PLACEMENT: InjectionKey<ComputedRef<BaseFloating>> = Symbol('pegboard toolbar tips')

/** Where a toolbar's tips open: below a row of buttons, beside a column of them. */
export function provideTipPlacement(orientation: () => 'horizontal' | 'vertical') {
  const beside = useDrawnSide('end' as const)
  provide(
    TIP_PLACEMENT,
    computed(() => ({ side: orientation() === 'vertical' ? beside.value : 'bottom' })),
  )
}

export function useTipPlacement() {
  return inject(
    TIP_PLACEMENT,
    computed(() => ({ side: 'bottom' })),
  )
}
