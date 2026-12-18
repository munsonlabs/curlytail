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
    await expect.poll(() => document.querySelector('.icons-tab [data-own="spark"] svg')).not.toBeNull()
    await page.getByRole('button', { name: 'Remove spark' }).click()
    await expect.poll(() => kept.mock.calls.at(-1)?.[0].custom?.spark).toBeUndefined()
  })

  it('picks where they come from in a row of choices, saying what each means', async () => {
    await render({ render: () => h(BaseApp, null, () => h(CurlytailStudio, { kit, widgets: [card], samples, tour: false })) })
    await page.getByRole('button', { name: 'Icons', exact: true }).first().click()
    await expect.element(page.getByText('Every widget’s icons come from the app’s own.', { exact: false })).toBeVisible()
    await page.getByRole('radiogroup', { name: 'Where the icons come from' }).getByRole('radio', { name: 'An address' }).click()
    await expect.element(page.getByText('Where each icon’s SVG is', { exact: false })).toBeVisible()
  })
})

describe('the library’s look, in a browser', () => {
  it('groups its tokens as the reference does: a kind of text’s tokens under Type, the rating’s colour under Colours', async () => {
    await render({ render: () => h(BaseApp, null, () => h(CurlytailStudio, { kit, widgets: [card], samples, tour: false })) })
    await page.getByRole('button', { name: 'Theme', exact: true }).first().click()
    await expect.poll(() => document.querySelectorAll('.tokens-editor-group').length).toBeGreaterThan(1)
    const groupOf = (name: string) =>
      [...document.querySelectorAll('.tokens-editor-group')]
        .find((group) =>
          [...group.querySelectorAll('*')].some((part) => part.children.length === 0 && part.textContent?.trim().replace(/^--w-/, '') === name),
        )
        ?.querySelector('.tokens-editor-group-label')?.textContent
    expect([groupOf('rating'), groupOf('title-size'), groupOf('caption-size')]).toEqual(['Colours', 'Type', 'Type'])
    expect([...document.querySelectorAll('.tokens-editor-group-label')].map((label) => label.textContent)).toContain('Card and Box')
  })
})
