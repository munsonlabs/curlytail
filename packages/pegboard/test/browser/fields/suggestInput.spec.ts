import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import SuggestInput from '@/components/fields/SuggestInput/SuggestInput.vue'
import { mountInApp } from '../mount'

describe('SuggestInput, in a browser', () => {
  it('says what was typed once it’s settled with Enter, whether or not it’s v-model’d', async () => {
    const changes: string[] = []
    const typed = ref('')
    await mountInApp(() => [
      h(SuggestInput, { 'aria-label': 'Alone', items: ['var(--w-space-1)'], onChange: (value: string) => changes.push(`alone ${value}`) }),
      h(SuggestInput, {
        'aria-label': 'Bound',
        modelValue: typed.value,
        'onUpdate:modelValue': (value: string | number) => (typed.value = String(value)),
        onChange: (value: string) => changes.push(`bound ${value}`),
      }),
    ])
    await userEvent.fill(page.getByRole('combobox', { name: 'Alone' }), '0.5')
    await userEvent.keyboard('{Enter}')
    await userEvent.fill(page.getByRole('combobox', { name: 'Bound' }), '12px')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => changes).toEqual(['alone 0.5', 'bound 12px'])
    expect(typed.value).toBe('12px')
  })

  it('says nothing when what was set from outside is left as it was', async () => {
    const changes: string[] = []
    await mountInApp(() => h(SuggestInput, { 'aria-label': 'Gap', modelValue: '8px', onChange: (value: string) => changes.push(value) }))
    await page.getByRole('combobox', { name: 'Gap' }).click()
    await userEvent.keyboard('{Enter}')
    expect(changes).toEqual([])
  })
})
