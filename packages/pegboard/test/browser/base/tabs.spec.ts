import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import BaseTabs from '@/components/base/BaseTabs/BaseTabs.vue'
import { mountInApp } from '../mount'

const items = [
  { value: 'layers', label: 'Layers' },
  { value: 'assets', label: 'Assets', disabled: true },
  { value: 'history', label: 'History' },
]

async function mountTabs(orientation: 'horizontal' | 'vertical' = 'horizontal') {
  const chosen = ref('layers')
  await mountInApp(() =>
    h(
      BaseTabs,
      { items, label: 'Panels', orientation, modelValue: chosen.value, 'onUpdate:modelValue': (next?: string) => (chosen.value = next!) },
      { content: ({ item }: { item: { label: string } }) => h('p', `${item.label} panel`) },
    ),
  )
  return chosen
}

describe('BaseTabs', () => {
  it('shows the panel of the tab clicked', async () => {
    const chosen = await mountTabs()
    await expect.element(page.getByRole('tablist', { name: 'Panels' })).toBeVisible()
    await page.getByRole('tab', { name: 'History' }).click()
    expect(chosen.value).toBe('history')
    await expect.element(page.getByRole('tabpanel', { name: 'History' })).toHaveTextContent('History panel')
  })

  it('moves with the arrows, past a tab that can’t be chosen, and round from the end', async () => {
    const chosen = await mountTabs()
    await page.getByRole('tab', { name: 'Layers' }).click()
    await userEvent.keyboard('{ArrowRight}')
    expect(chosen.value).toBe('history')
    await expect.element(page.getByRole('tab', { name: 'History' })).toHaveFocus()
    await userEvent.keyboard('{ArrowRight}')
    expect(chosen.value).toBe('layers')
  })

  it('runs down its side with the up and down arrows when vertical', async () => {
    const chosen = await mountTabs('vertical')
    await page.getByRole('tab', { name: 'Layers' }).click()
    await userEvent.keyboard('{ArrowDown}')
    expect(chosen.value).toBe('history')
    await expect.element(page.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
  })

  it('is tabs alone without its content, choosing a view drawn elsewhere', async () => {
    const chosen = ref('latest')
    await mountInApp(() =>
      h(BaseTabs, {
        items: [
          { value: 'latest', label: 'Latest' },
          { value: 'saved', label: 'Saved' },
        ],
        content: false,
        size: 'xs',
        label: 'Feed',
        modelValue: chosen.value,
        'onUpdate:modelValue': (next?: string) => (chosen.value = next!),
      }),
    )
    await page.getByRole('tab', { name: 'Saved' }).click()
    expect(chosen.value).toBe('saved')
    expect(document.querySelector('[role="tabpanel"]')).toBeNull()
  })
})
