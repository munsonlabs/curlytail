import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import BaseCheckbox from '@/components/base/BaseCheckbox/BaseCheckbox.vue'
import BaseRadioGroup from '@/components/base/BaseRadioGroup/BaseRadioGroup.vue'
import BaseSwitch from '@/components/base/BaseSwitch/BaseSwitch.vue'
import { mountInApp } from '../mount'

describe('BaseSwitch and BaseCheckbox', () => {
  it('turn with a click on their label, and with the keyboard', async () => {
    const snap = ref(false)
    const shown = ref<boolean | 'indeterminate'>('indeterminate')
    await mountInApp(() => [
      h(BaseSwitch, { label: 'Snap', modelValue: snap.value, 'onUpdate:modelValue': (next: boolean) => (snap.value = next) }),
      h(BaseCheckbox, {
        label: 'Every layer',
        modelValue: shown.value,
        'onUpdate:modelValue': (next: boolean | 'indeterminate') => (shown.value = next),
      }),
    ])
    const toggle = page.getByRole('switch', { name: 'Snap' })
    await page.getByText('Snap').click()
    expect(snap.value).toBe(true)
    await expect.element(toggle).toHaveAttribute('aria-checked', 'true')
    toggle.element().focus()
    await userEvent.keyboard(' ')
    expect(snap.value).toBe(false)

    const box = page.getByRole('checkbox', { name: 'Every layer' })
    await expect.element(box).toHaveAttribute('aria-checked', 'mixed')
    await page.getByText('Every layer').click()
    expect(shown.value).toBe(true)
  })

  it('name their parts’ classes, and are sized by the custom properties set around them', async () => {
    const sizes = '--base-switch-thumb-size: 0.5rem; --base-checkbox-box-size: 0.5rem'
    await mountInApp(() =>
      h('div', { style: sizes }, [
        h(BaseSwitch, { label: 'Snap', ui: { thumb: 'snap-thumb', label: 'snap-label' } }),
        h(BaseCheckbox, { label: 'Rulers', ui: { root: 'rulers' } }),
      ]),
    )
    await expect.element(page.getByText('Snap')).toHaveClass('snap-label')
    const thumb = document.querySelector('.snap-thumb')!
    expect(getComputedStyle(thumb).width).toBe('8px')
    const box = page.getByRole('checkbox', { name: 'Rulers' }).element()
    expect(box.closest('.rulers')).not.toBeNull()
    expect(getComputedStyle(box).width).toBe('8px')
  })
})

describe('BaseRadioGroup', () => {
  const KINDS = [
    { label: 'Widget', value: 'widget', description: 'Draws data' },
    { label: 'Component', value: 'component', description: 'Reused by widgets' },
  ]

  it('picks the card clicked anywhere, and another with the arrows', async () => {
    const kind = ref('widget')
    await mountInApp(() =>
      h(BaseRadioGroup, {
        items: KINDS,
        orientation: 'horizontal',
        variant: 'card',
        indicator: 'hidden',
        legend: 'Make a',
        modelValue: kind.value,
        'onUpdate:modelValue': (next?: string | number) => (kind.value = next as string),
      }),
    )
    await expect.element(page.getByRole('radiogroup')).toBeVisible()
    await page.getByText('Reused by widgets').click()
    expect(kind.value).toBe('component')
    const component = page.getByRole('radio', { name: /Component/ })
    await expect.element(component).toHaveAttribute('aria-checked', 'true')
    component.element().focus()
    await userEvent.keyboard('{ArrowLeft>}')
    await expect.poll(() => kind.value).toBe('widget')
    await userEvent.keyboard('{/ArrowLeft}')
  })

  it('labels each dot by its choice in a list', async () => {
    const kind = ref<string | number>()
    await mountInApp(() =>
      h(BaseRadioGroup, { items: ['Light', 'Dark'], modelValue: kind.value, 'onUpdate:modelValue': (next?: string | number) => (kind.value = next) }),
    )
    await page.getByText('Dark').click()
    expect(kind.value).toBe('Dark')
  })
})
