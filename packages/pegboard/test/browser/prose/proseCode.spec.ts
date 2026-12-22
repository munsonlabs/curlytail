import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { ProseCode } from '@/index'
import { mountInApp } from '../mount'

// What shiki's codeToHtml gives with `themes: { light, dark }` and `defaultColor: false`.
const HIGHLIGHTED =
  '<pre class="shiki shiki-themes github-light github-dark" style="--shiki-light:#24292e;--shiki-dark:#e1e4e8" tabindex="0"><code><span class="line"><span style="--shiki-light:#D73A49;--shiki-dark:#F97583">const</span><span style="--shiki-light:#24292E;--shiki-dark:#E1E4E8"> a = 1</span></span></code></pre>'

describe('ProseCode', () => {
  it('heads the code with its file’s name, and copies the code as it is', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    await mountInApp(() => h(ProseCode, { code: 'const a = 1', html: HIGHLIGHTED, filename: 'src/a.ts', language: 'ts' }))
    await expect.element(page.getByText('src/a.ts')).toBeVisible()
    await page.getByRole('button', { name: 'Copy' }).click()
    expect(writeText).toHaveBeenCalledWith('const a = 1')
  })

  it('colours the code by shiki’s light colours, and its dark ones in the dark', async () => {
    await mountInApp(() => [
      h(ProseCode, { code: 'const a = 1', html: HIGHLIGHTED, ui: { root: 'in-light' } }),
      h('div', { class: 'dark' }, h(ProseCode, { code: 'const a = 1', html: HIGHLIGHTED, ui: { root: 'in-dark' } })),
    ])
    const keyword = (where: string) => document.querySelector(`.${where} .line > span`)!
    await expect.poll(() => getComputedStyle(keyword('in-light')).color).toBe('rgb(215, 58, 73)')
    expect(getComputedStyle(keyword('in-dark')).color).toBe('rgb(249, 117, 131)')
  })

  it('draws the code plain when it’s given no highlighting, its copy button showing on hover', async () => {
    await mountInApp(() => h(ProseCode, { code: 'npm install' }))
    const code = page.getByText('npm install')
    await expect.element(code).toBeVisible()
    expect(code.element().closest('pre')).not.toBeNull()
    const copy = page.getByRole('button', { name: 'Copy' }).element()
    expect(getComputedStyle(copy).opacity).toBe('0')
    await code.hover()
    await expect.poll(() => getComputedStyle(copy).opacity).toBe('1')
  })
})
