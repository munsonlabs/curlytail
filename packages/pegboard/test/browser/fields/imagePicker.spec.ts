import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import ImagePicker from '@/components/fields/ImagePicker/ImagePicker.vue'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

const IMAGES = [
  { name: 'logo.svg', url: '/logo.svg', file: 'logo.svg' },
  { name: 'badge.svg', url: '/badge.svg', file: 'badge.svg' },
]

describe('ImagePicker', () => {
  it('picks one of its images, and hands over what’s uploaded and what’s removed', async () => {
    const value = ref('/logo.svg')
    const opened = vi.fn()
    const upload = vi.fn()
    const remove = vi.fn()
    await mountInApp(() =>
      h(ImagePicker, {
        images: IMAGES,
        accept: '.svg',
        modelValue: value.value,
        'onUpdate:modelValue': (next) => (value.value = next),
        'onUpdate:open': opened,
        onUpload: upload,
        onRemove: remove,
      }),
    )
    await page.getByRole('button', { name: 'Pick an image' }).click()
    expect(opened).toHaveBeenCalledWith(true)
    await expect.element(page.getByRole('button', { name: 'Use logo.svg' })).toHaveAttribute('aria-pressed', 'true')
    await page.getByRole('button', { name: 'Remove badge.svg' }).click()
    expect(remove.mock.calls[0][0].file).toBe('badge.svg')

    await userEvent.upload(document.querySelector('.image-picker-files')!, new File(['<svg/>'], 'mark.svg', { type: 'image/svg+xml' }))
    expect(upload.mock.calls[0][0].map((file: File) => file.name)).toEqual(['mark.svg'])

    await page.getByRole('button', { name: 'Use badge.svg' }).click()
    await expect.poll(() => value.value).toBe('/badge.svg')
    await expect.element(page.getByRole('button', { name: 'Use badge.svg' })).not.toBeInTheDocument()
  })

  it('says there are none yet, in a sheet on a phone', async () => {
    await page.viewport(390, 844)
    await mountInApp(() => h(ImagePicker, { images: [], empty: 'No pictures yet.' }))
    await page.getByRole('button', { name: 'Pick an image' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Pick an image' })).toBeVisible()
    await expect.element(page.getByText('No pictures yet.')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Upload' })).toBeVisible()
  })
})
