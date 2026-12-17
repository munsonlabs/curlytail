import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { CanvasPlaceholder } from '@/index'
import { mountInApp } from '../mount'

describe('CanvasPlaceholder', () => {
  it('takes the width it’s given and the height of its words, in the ink around it', async () => {
    await mountInApp(() =>
      h('div', { style: 'width: 240px; color: rgb(250, 250, 250); background: rgb(20, 20, 20)' }, [
        h(CanvasPlaceholder, { label: 'Image', note: 'story.image is empty here' }),
      ]),
    )
    const box = page.getByText('Image', { exact: true }).element().closest('.canvas-placeholder')!
    await expect.poll(() => box.getBoundingClientRect().width).toBe(240)
    expect(box.getBoundingClientRect().height).toBeLessThan(60)
    expect(getComputedStyle(box).color).toBe('rgb(250, 250, 250)')
    expect(getComputedStyle(box).borderTopStyle).toBe('dashed')
  })
})
