import { h } from 'vue'
import { render } from 'vitest-browser-vue'
import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { IconSet } from '@curlytail/core'
import { CurlytailStudio } from '@curlytail/editor'
import { BaseApp } from '@curlytail/pegboard'
import { card, kit, samples } from '../fixtures'

describe('a library’s icons, in a browser', () => {
  it('cleans a pasted SVG before it’s kept, and draws it as the library’s own', async () => {
    const kept = vi.fn<(icons: IconSet) => void>()
    await render({ render: () => h(BaseApp, null, () => h(CurlytailStudio, { kit, widgets: [card], samples, tour: false, 'onUpdate:icons': kept })) })
    await page.getByRole('button', { name: 'Icons', exact: true }).first().click()
    await userEvent.fill(page.getByRole('textbox', { name: 'A new icon’s name' }), 'spark')
    await page.getByRole('button', { name: 'Add' }).click()
    const pasted = '<svg viewBox="0 0 24 24" onload="alert(1)"><script>alert(2)</script><path d="M2 2h20v20z"/></svg>'
    await userEvent.fill(page.getByRole('textbox', { name: 'spark as an SVG of your own' }), pasted)
    await page.getByRole('button', { name: 'Keep this SVG' }).click()
    await expect.poll(() => kept.mock.calls.at(-1)?.[0].custom?.spark).toMatch(/^<svg[^>]*><path d="M2 2h20v20z"><\/path><\/svg>$/)
    await expect.poll(() => document.querySelector('.icons-tab .icon-tile svg')).not.toBeNull()
  })
})
