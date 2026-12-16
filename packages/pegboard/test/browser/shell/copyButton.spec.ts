import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h } from 'vue'
import CopyButton from '@/components/shell/CopyButton/CopyButton.vue'
import { mountInApp } from '../mount'

describe('CopyButton, clicked', () => {
  it('says it’s copied in place, and goes back to copying after a while', async () => {
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    await mountInApp(() => h(CopyButton, { text: 'card', wait: 300 }))
    const button = page.getByRole('button', { name: 'Copy' })
    await expect.element(button).toBeVisible()
    const element = button.element()
    // Each label as it's shown: a busy machine can take longer to look than the label stays.
    const labels: string[] = []
    new MutationObserver(() => labels.push(element.textContent!.trim())).observe(element, { subtree: true, characterData: true, childList: true })
    await button.click()
    await expect.poll(() => labels).toContain('Copied')
    expect(writeText).toHaveBeenCalledWith('card')
    await expect.poll(() => labels.at(-1)).toBe('Copy')
  })

  it('as only an icon, is pressed with the keyboard and renamed once copied', async () => {
    vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
    await mountInApp(() => h(CopyButton, { text: 'card', label: 'Copy the id', iconOnly: true, wait: 60_000 }))
    const button = page.getByRole('button', { name: 'Copy the id' })
    await expect.element(button).toBeVisible()
    // WebKit doesn't tab to buttons by default, so it's focused as Tab would.
    button.element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('button', { name: 'Copied' })).toBeVisible()
  })
})
