import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import DisabledReason from '@/components/shell/DisabledReason/DisabledReason.vue'
import { mountInApp } from '../mount'

const publish = (reason: string | undefined, onClick = vi.fn()) =>
  mountInApp(() =>
    h(DisabledReason, { reason }, { default: ({ off }: { off: boolean }) => h(BaseButton, { label: 'Publish', disabled: off, onClick }) }),
  )

describe('DisabledReason', () => {
  it('disables its control, and says why in a tooltip when it’s focused', async () => {
    const onClick = vi.fn()
    await publish('Only a publisher can do this: you’re an editor.', onClick)
    const button = page.getByRole('button', { name: 'Publish' })
    await expect.element(button).toBeDisabled()
    ;(button.element().parentElement as HTMLElement).focus()
    await expect.element(page.getByRole('tooltip')).toHaveTextContent('Only a publisher can do this: you’re an editor.')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('leaves its control as it is with no reason', async () => {
    const onClick = vi.fn()
    await publish(undefined, onClick)
    const button = page.getByRole('button', { name: 'Publish' })
    await expect.element(button).toBeEnabled()
    await button.click()
    expect(onClick).toHaveBeenCalled()
  })
})
