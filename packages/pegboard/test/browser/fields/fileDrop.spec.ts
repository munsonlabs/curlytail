import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import FileDrop from '@/components/fields/FileDrop/FileDrop.vue'
import { mountInApp } from '../mount'

const json = (name: string) => new File(['{}'], name, { type: 'application/json' })

describe('FileDrop, chosen', () => {
  it('takes a file chosen with its button, and none while it’s busy', async () => {
    const busy = ref(false)
    const files = vi.fn()
    await mountInApp(() => h(FileDrop, { accept: '.json', busy: busy.value, onFiles: files }))
    const input = document.querySelector('.file-drop-input')!
    await expect.element(page.getByRole('button', { name: 'Choose…' })).toBeVisible()
    await userEvent.upload(input, json('library.json'))
    expect(files.mock.calls[0][0].map((each: File) => each.name)).toEqual(['library.json'])

    busy.value = true
    await expect.element(page.getByRole('status')).toHaveTextContent('Uploading…')
    await expect.element(page.getByRole('button', { name: 'Choose…' })).not.toBeInTheDocument()
    await userEvent.upload(input, json('another.json'))
    expect(files).toHaveBeenCalledTimes(1)
  })
})
