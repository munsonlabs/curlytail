import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { AiOrb, BaseButton, PromptThread } from '@/index'
import type { PromptThreadEntry } from '@/index'
import { mountInApp } from '../mount'

const done: PromptThreadEntry = {
  id: 1,
  prompt: 'A compact version',
  status: 'done',
  at: 0,
  endedAt: 12_000,
  label: 'Changing Card',
  steps: [{ label: 'Asking the AI', detail: 'the quick model', state: 'done' }],
  note: 'Made it compact.',
  summary: '1 changed.',
}

describe('PromptThread', () => {
  it('says each request, what it was, how long it took, its steps and its note, with what can be done with it', async () => {
    await mountInApp(() => h(PromptThread, { entries: [done] }, { entry: () => h(BaseButton, { label: 'Keep' }) }))
    const thread = page.getByRole('log', { name: 'Conversation' })
    for (const said of ['A compact version', 'Changing Card', '12s', 'Asking the AI', 'the quick model', 'Made it compact.', '1 changed.'])
      await expect.element(thread.getByText(said, { exact: true })).toBeVisible()
    await expect.element(thread.getByRole('button', { name: 'Keep' })).toBeVisible()
  })

  it('ticks while the newest thinks, saying what its step is doing, and says why one failed in the error’s colour', async () => {
    const failed: PromptThreadEntry = { id: 2, prompt: 'Purple', status: 'failed', at: 0, endedAt: 1000, note: 'Gave up after 3 tries.' }
    const running: PromptThreadEntry = {
      id: 3,
      prompt: 'Louder',
      status: 'running',
      at: Date.now(),
      steps: [{ label: 'Asking the AI', detail: 'the quick model', live: 'Writing the changes', state: 'active' }],
    }
    await mountInApp(() => [
      h(PromptThread, { entries: [failed, running] }),
      h('span', { class: 'error-probe', style: { color: 'var(--editor-error)' } }),
    ])
    await expect.element(page.getByText(/^thinking \ds$/)).toBeVisible()
    await expect.element(page.getByText('Writing the changes')).toBeVisible()
    expect(document.querySelector('[data-thinking]')).not.toBeNull()
    const note = page.getByText('Gave up after 3 tries.')
    await expect.element(note).toBeVisible()
    expect(getComputedStyle(note.element()).color).toBe(getComputedStyle(document.querySelector('.error-probe')!).color)
  })

  it('draws the orb as a ring, hidden from a screen reader', async () => {
    await mountInApp(() => h(AiOrb, { ui: { root: 'orb' } }))
    await expect.poll(() => document.querySelector('.orb')).not.toBeNull()
    const orb = document.querySelector('.orb')!
    expect([orb.getAttribute('aria-hidden'), orb.getBoundingClientRect().width]).toEqual(['true', 18])
  })
})
