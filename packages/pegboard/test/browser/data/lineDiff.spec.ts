import { describe, expect, it } from 'vite-plus/test'
import { page } from 'vite-plus/test/browser'
import { h } from 'vue'
import { LineDiff } from '@/index'
import { mountInApp } from '../mount'

const lines = (count: number, changedAt?: number) =>
  Array.from({ length: count }, (_, at) => (at === changedAt ? `  "line ${at}": "changed",` : `  "line ${at}": "as it was",`)).join('\n')

describe('LineDiff', () => {
  it('marks each line gone and each new, the gone one first, and keeps a few unchanged lines round them', async () => {
    await mountInApp(() => h(LineDiff, { before: lines(20), after: lines(20, 10) }))
    const changes = page.getByRole('group', { name: 'Changes' })
    await expect.element(changes).toBeVisible()
    const removed = changes.element().querySelectorAll('del')
    const added = changes.element().querySelectorAll('ins')
    expect([...removed].map((line) => line.textContent)).toEqual(['−  "line 10": "as it was",'])
    expect([...added].map((line) => line.textContent)).toEqual(['+  "line 10": "changed",'])
    expect(removed[0]!.compareDocumentPosition(added[0]!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    await expect.element(changes.getByText('7 unchanged lines').first()).toBeVisible()
    expect(changes.element().querySelectorAll('[data-kind="same"]')).toHaveLength(6)
  })

  it('shows every line given room enough, and says so when nothing changed', async () => {
    await mountInApp(() => [h(LineDiff, { before: lines(5), after: lines(5, 0), context: 10 }), h(LineDiff, { before: lines(5), after: lines(5) })])
    expect(document.querySelectorAll('[data-kind="folded"]')).toHaveLength(0)
    expect(document.querySelectorAll('[data-kind="same"]')).toHaveLength(4)
    await expect.element(page.getByText('No changes: they’re the same.')).toBeVisible()
  })

  it('tells a line added at the end from one taken away, with nothing before', async () => {
    await mountInApp(() => [h(LineDiff, { before: '', after: 'one\ntwo', label: 'New widget' }), h(LineDiff, { before: 'one\ntwo', after: 'one' })])
    const added = page.getByRole('group', { name: 'New widget' }).element()
    expect([...added.querySelectorAll('[data-slot="line"]')].map((line) => line.getAttribute('data-kind'))).toEqual(['added', 'added'])
    expect([...document.querySelectorAll('del')].map((line) => line.textContent)).toEqual(['−two'])
  })
})
