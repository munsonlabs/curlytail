import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import LightDarkField from '@/components/fields/LightDarkField/LightDarkField.vue'
import { mountInApp } from '../mount'

async function mountField(start: string | undefined) {
  const value = ref(start)
  // As wide as an inspector's field, so its picker opens beside it, on the page.
  await mountInApp(() =>
    h('div', { style: 'width: 240px' }, [
      h(LightDarkField, {
        modelValue: value.value,
        label: 'Background',
        swatches: ['#ffffff', '#18181b'],
        start: '#ffffff',
        textOf: (colour: string) => (colour === '#18181b' ? 'ink' : colour),
        'onUpdate:modelValue': (next: string | undefined) => (value.value = next),
      }),
    ]),
  )
  return value
}

describe('LightDarkField', () => {
  it('splits one colour into a light and a dark, each picked on its own, and joins them again', async () => {
    const value = await mountField('#ffffff')
    await page.getByRole('button', { name: 'Background: light and dark apart' }).click()
    expect(value.value).toBe('light-dark(#ffffff, #ffffff)')
    await page.getByRole('button', { name: /^Background in dark/ }).click()
    await expect.element(page.getByRole('button', { name: '#ffffff', exact: true, pressed: true })).toBeVisible()
    await page.getByRole('button', { name: '#18181b' }).click()
    await expect.poll(() => value.value).toBe('light-dark(#ffffff, #18181b)')
    await expect.element(page.getByRole('button', { name: 'Background in dark: ink' })).toBeVisible()
    await page.getByRole('button', { name: 'Background: light and dark apart' }).click()
    expect(value.value).toBe('#ffffff')
  })

  it('starts a pair from its start with nothing set, and clears to none', async () => {
    const value = await mountField(undefined)
    await expect.element(page.getByRole('button', { name: 'Background: None' })).toBeVisible()
    await page.getByRole('button', { name: 'Background: light and dark apart' }).click()
    expect(value.value).toBe('light-dark(#ffffff, #ffffff)')
    await page.getByRole('button', { name: 'Background: none' }).click()
    expect(value.value).toBeUndefined()
  })
})
