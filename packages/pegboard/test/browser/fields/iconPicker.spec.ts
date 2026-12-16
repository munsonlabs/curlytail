import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import IconPicker from '@/components/fields/IconPicker/IconPicker.vue'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

const ICONS = ['house', 'heart', { name: 'star', tags: ['favourite'], mark: 'primary', markLabel: 'Your own' }, 'sun', 'moon', 'cloud', 'rain']
const glyph = ({ icon }: { icon: string }) => h('svg', { 'data-glyph': icon, viewBox: '0 0 10 10' })

async function mountIconPicker(start?: string, props: Record<string, unknown> = {}) {
  const value = ref(start)
  await mountInApp(() =>
    h(IconPicker, { icons: ICONS, ...props, modelValue: value.value, 'onUpdate:modelValue': (next: string) => (value.value = next) }, { glyph }),
  )
  return value
}

describe('IconPicker', () => {
  it('searches by name and tag as you type, Enter picking the first found', async () => {
    const value = await mountIconPicker('house')
    await page.getByRole('button', { name: 'Icon: house' }).click()
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Search icons')
    expect(document.querySelectorAll('[data-glyph]').length).toBe(ICONS.length + 1)
    await expect.element(page.getByRole('img', { name: 'Your own' })).toBeInTheDocument()
    await userEvent.keyboard('favou')
    await expect.element(page.getByRole('button', { name: 'heart' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe('star')
    await expect.element(page.getByRole('button', { name: 'Icon: star' })).toBeVisible()
  })

  it('moves through the grid with the arrows, and takes a typed name when its pattern allows', async () => {
    const value = await mountIconPicker('', { placeholder: 'sun', typedName: /^[a-z]+$/ })
    await page.getByRole('button', { name: 'Icon: sun' }).click()
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Search icons')
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    expect(document.activeElement?.getAttribute('title')).toBe('heart')
    await userEvent.keyboard('{ArrowUp}')
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Search icons')
    await userEvent.keyboard('{ArrowDown}{ArrowRight}')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe('heart')
    await expect.poll(() => document.querySelector('.icon-list')).toBeNull()

    await page.getByRole('button', { name: 'Icon: heart' }).click()
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Search icons')
    await userEvent.keyboard('rocket')
    await expect.element(page.getByRole('button', { name: 'Use rocket' })).toBeVisible()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe('rocket')
  })

  it('comes up in a sheet on a phone, a tap picking', async () => {
    await page.viewport(390, 844)
    const value = await mountIconPicker('house')
    await page.getByRole('button', { name: 'Icon: house' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Icon' })).toBeVisible()
    await cameToRest('.editor-sheet')
    await page.getByRole('button', { name: 'moon' }).click()
    await expect.poll(() => value.value).toBe('moon')
  })
})
