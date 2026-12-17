import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { cellOf, home, mountLayoutEditor } from './mountLayoutEditor'

const sideFill = (layout: ReturnType<typeof home>) => layout.sections[0]!.slots[1]!.fill
// Advert's tiles come first, then Story card's.
const insertTile = (name: string) => page.getByRole('button', { name, exact: true }).last()

describe('the layout editor’s panels, in a browser', () => {
  it('has a slot take a widget’s items when it’s dropped there, and a variant’s filter toggle only', async () => {
    const state = await mountLayoutEditor()
    await expect.poll(() => cellOf('side')).toBeTruthy()
    await expect.element(insertTile('By its rules')).toBeVisible()
    await userEvent.dragAndDrop(insertTile('By its rules'), page.elementLocator(cellOf('side')), { steps: 10 })
    await expect.poll(() => sideFill(state.layout)?.widgets).toEqual([{ widget: 'story-card' }])
    await userEvent.dragAndDrop(insertTile('urgent'), page.elementLocator(cellOf('side')), { steps: 10 })
    await expect.poll(() => sideFill(state.layout)?.widgets).toEqual([{ widget: 'story-card', variant: 'urgent' }])
    const only = page.getByRole('button', { name: 'Only the items Story card · urgent suits' })
    await expect.element(only).toBeVisible()
    await only.click()
    expect(sideFill(state.layout)?.widgets).toEqual([{ widget: 'story-card', variant: 'urgent', only: true }])
    await only.click()
    expect(sideFill(state.layout)?.widgets).toEqual([{ widget: 'story-card', variant: 'urgent' }])
  })

  it('picks a section’s band colour from the theme, as a light-dark() pair', async () => {
    const state = await mountLayoutEditor()
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    await page.getByRole('button', { name: 'Add a background' }).first().click()
    expect(state.layout.sections[0]!.style).toEqual({ background: 'var(--w-surface)' })
    await page.getByRole('button', { name: 'Background: light and dark apart' }).click()
    await page.getByRole('button', { name: /^Background in dark/ }).click()
    await page.getByRole('button', { name: 'w-text', exact: true }).click()
    await expect.poll(() => state.layout.sections[0]!.style?.background).toBe('light-dark(var(--w-surface), var(--w-text))')
    await expect.poll(() => document.querySelector<HTMLElement>('[data-band="0"]')?.style.background).toContain('light-dark')
  })

  it('reads the app’s context for a variant’s rule, and offers a Used when rule its sources', async () => {
    const state = await mountLayoutEditor({ ...home(), variants: [{ id: 'members', label: 'Members', when: { if: 'app.isActive' } }] })
    await page.getByRole('radio', { name: 'Full' }).click()
    await expect.element(page.getByText('Members', { exact: true }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Who’s reading' }).click()
    await page.getByRole('switch').click()
    await expect.element(page.getByText('no variant holds', { exact: false })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    await page.getByRole('button', { name: 'Always: add a rule' }).first().click()
    await expect.poll(() => state.layout.match?.length).toBe(1)
    expect(['story.headline', 'story.urgent', 'app.isActive']).toContain((state.layout.match![0] as { path: string }).path)
  })

  it('lists the layout’s issues, each picking its slot, and updates them as the layout changes', async () => {
    const broken = home()
    broken.sections[0]!.slots[1]!.fill = { take: 1, widgets: [{ widget: 'gone' }] }
    await mountLayoutEditor(broken)
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    const issue = page.getByText(/Unknown widget "gone"/)
    await expect.element(issue).toBeVisible()
    await issue.click()
    await page.getByRole('button', { name: 'Stop taking gone’s items' }).click()
    await expect.element(issue).not.toBeInTheDocument()
    await expect.element(page.getByText('None: it draws as written.')).toBeVisible()
  })
})
