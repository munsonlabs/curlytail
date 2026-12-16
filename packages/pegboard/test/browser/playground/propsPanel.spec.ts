import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h } from 'vue'
import PropsPanel from '../../../playground/app/PropsPanel/PropsPanel.vue'
import type { Controls } from '../../../playground/lib/controls'
import { useLiveProps } from '../../../playground/lib/liveProps'
import { mountInApp } from '../mount'

// The stage's live instance, its controls, and its markup, as the playground draws them.
async function mountLive(controls: Controls) {
  let markup = () => ''
  const Live = defineComponent(() => {
    const live = useLiveProps(() => controls)
    markup = () => live.markup.value
    return () => [h(live.component.value!, live.bound.value), h(PropsPanel, { live })]
  })
  await mountInApp(() => h(Live))
  return () => markup()
}

describe('The playground’s Props panel', () => {
  it('drives the live part as its props are set, writes it as markup, and resets', async () => {
    const markup = await mountLive({ of: 'ConfirmButton', values: { label: 'Delete' }, choices: { color: ['error', 'primary'] } })
    await expect.element(page.getByRole('button', { name: 'Delete' })).toBeVisible()
    await expect.poll(markup).toBe('<ConfirmButton label="Delete" />')
    const reset = page.getByRole('button', { name: 'Reset' })
    await expect.element(reset).toBeDisabled()

    const label = page.getByLabelText('label', { exact: true })
    await label.clear()
    await label.fill('Remove')
    await expect.element(page.getByRole('button', { name: 'Remove' })).toBeVisible()
    await page.getByLabelText('wait', { exact: true }).fill('2000')
    await userEvent.keyboard('{Tab}')
    await expect.poll(markup).toBe('<ConfirmButton label="Remove" :wait="2000" />')

    await reset.click()
    await expect.element(page.getByRole('button', { name: 'Delete' })).toBeVisible()
    await expect.poll(markup).toBe('<ConfirmButton label="Delete" />')
  })

  it('keeps the value a part changes itself, as its v-model', async () => {
    const items = [
      { value: 'sm', label: 'S' },
      { value: 'lg', label: 'L' },
    ]
    await mountLive({ of: 'EditorSegmented', values: { modelValue: 'sm', label: 'Size', items } })
    await page.getByRole('radio', { name: 'L' }).click()
    await expect.element(page.getByLabelText('v-model', { exact: true })).toHaveTextContent('lg')
  })
})
