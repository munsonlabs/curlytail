import { describe, expect, it, vi } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { ProseCallout } from '@/index'
import { mountInApp, stubRouter } from '../mount'

describe('ProseCallout', () => {
  it('is a note, a tip, a warning or a danger, each in its own colour, named for its kind', async () => {
    await mountInApp(() => (['note', 'tip', 'warning', 'danger'] as const).map((kind) => h(ProseCallout, { kind }, () => h('p', `A ${kind}.`))))
    for (const [kind, name, colour] of [
      ['note', 'Note', 'info'],
      ['tip', 'Tip', 'success'],
      ['warning', 'Warning', 'warning'],
      ['danger', 'Danger', 'error'],
    ]) {
      const callout = page.getByRole('complementary', { name })
      await expect.element(callout).toBeVisible()
      expect(callout.element().getAttribute('data-kind')).toBe(kind)
      expect(callout.element().querySelector('.base-alert')!.getAttribute('data-color')).toBe(colour)
      expect(callout.element().querySelector('.base-alert-icon')).not.toBeNull()
    }
  })

  it('keeps its words in the page’s colour, only its tint and edge saying its kind', async () => {
    await mountInApp(() => h(ProseCallout, { kind: 'danger' }, () => h('p', 'Careful.')))
    const words = page.getByText('Careful.').element()
    await expect.element(page.getByText('Careful.')).toBeVisible()
    const text = getComputedStyle(document.querySelector('.editor-app')!).color
    expect(getComputedStyle(words).color).toBe(text)
  })

  it('given somewhere to go, is a link there with an arrow, through the app’s router', async () => {
    const push = vi.fn()
    await mountInApp(
      () => h(ProseCallout, { kind: 'note', title: 'The playground', to: '/pegboard/parts' }, () => h('p', 'Every part.')),
      [stubRouter(push)],
    )
    const link = page.getByRole('link', { name: 'The playground' })
    await expect.element(link).toBeVisible()
    expect(link.element().querySelector('.prose-callout-arrow')).not.toBeNull()
    await link.click()
    expect(push).toHaveBeenCalledWith('/pegboard/parts')
  })
})
