import { describe, expect, it } from 'vite-plus/test'
import { defineComponent, h, ref, type Ref } from 'vue'
import { useFitLevel } from '@/composables/useFitLevel'
import { mountInApp } from '../mount'

/** Two bars side by side in a room `width` px wide; each level up, the first bar's label is shorter. */
async function mountRoom(width: Ref<number>) {
  let fit: ReturnType<typeof useFitLevel> | undefined
  const Room = defineComponent(() => {
    const root = ref<HTMLElement>()
    fit = useFitLevel({ levels: 2, root: () => root.value })
    const labels = ['A long label for the first bar', 'Shorter', 'S']
    const bar = (text: string) => h('div', { 'data-fit-bar': '', style: 'min-width: 0; overflow: hidden; white-space: nowrap' }, text)
    return () => h('div', { ref: root, style: `display: flex; gap: 16px; width: ${width.value}px` }, [bar(labels[fit!.level.value]), bar('Second')])
  })
  await mountInApp(() => h(Room))
  return () => fit!.level.value
}

describe('useFitLevel', () => {
  it('folds as the room gets smaller, and unfolds as it grows again', async () => {
    const width = ref(600)
    const level = await mountRoom(width)
    await expect.poll(level).toBe(0)

    width.value = 160
    await expect.poll(level).toBe(1)
    width.value = 90
    await expect.poll(level).toBe(2)

    // Only the room grows here: the folded bars alone would never say there's space again.
    width.value = 600
    await expect.poll(level).toBe(0)
  })
})
