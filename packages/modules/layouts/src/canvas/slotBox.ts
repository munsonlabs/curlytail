import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { Ref } from 'vue'

export interface SlotBox {
  left: number
  top: number
  width: number
  height: number
  span: number
  rows: number
}

// A slot's own cell, never a full-width item split out of it, unless that's all there is of it.
export const slotCell = (frame: HTMLElement, id: string): HTMLElement | null =>
  frame.querySelector<HTMLElement>(`[data-slot="${CSS.escape(id)}"]:not([data-full])`) ??
  frame.querySelector<HTMLElement>(`[data-slot="${CSS.escape(id)}"]`)

const spanOf = (value: string) => Number(/span (\d+)/.exec(value)?.[1]) || 1

export function useSlotBox(frame: Ref<HTMLElement | null>, selected: () => string | undefined, drawnBy: () => unknown[]) {
  const box = ref<SlotBox>()
  async function measure() {
    await nextTick()
    const id = selected()
    const cell = id && frame.value ? slotCell(frame.value, id) : null
    if (!cell || !frame.value) return void (box.value = undefined)
    const outer = frame.value.getBoundingClientRect()
    const rect = cell.getBoundingClientRect()
    const scale = outer.width / frame.value.offsetWidth || 1
    box.value = {
      left: (rect.left - outer.left) / scale,
      top: (rect.top - outer.top) / scale,
      width: rect.width / scale,
      height: rect.height / scale,
      span: spanOf(cell.style.gridColumn),
      rows: spanOf(cell.style.gridRow),
    }
  }
  watch(() => [selected(), ...drawnBy()], measure, { deep: true, immediate: true })
  let observer: ResizeObserver | undefined
  onMounted(() => {
    observer = new ResizeObserver(() => void measure())
    if (frame.value) observer.observe(frame.value)
  })
  onBeforeUnmount(() => observer?.disconnect())
  return box
}
