import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import UndoHistory from '@/components/panels/UndoHistory/UndoHistory.vue'
import { useHistory } from '@/composables/useHistory'
import { mountInApp } from '../mount'

describe('UndoHistory', () => {
  it('goes back to a step clicked, and along the list with the keyboard', async () => {
    const cards = ref<string[]>([])
    const history = useHistory()
    for (const name of ['A', 'B', 'C']) {
      const before = cards.value
      const after = [...before, name]
      cards.value = after
      history.record(`Add ${name}`, { undo: () => (cards.value = before), redo: () => (cards.value = after) })
    }
    await mountInApp(() => h(UndoHistory, { history }))

    await page.getByRole('button', { name: 'Add A' }).click()
    expect(cards.value).toEqual(['A'])
    await expect.element(page.getByRole('button', { name: 'Add A' })).toHaveAttribute('aria-current', 'step')

    await userEvent.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    expect(cards.value).toEqual(['A', 'B', 'C'])
    await userEvent.keyboard('{Home}{Enter}')
    expect(cards.value).toEqual([])
  })
})
