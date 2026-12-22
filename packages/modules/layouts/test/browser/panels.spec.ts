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

  it('reads the app’s context for a variant’s rule, and offers a Used when rule the app’s context alone', async () => {
    const state = await mountLayoutEditor({ ...home(), variants: [{ id: 'members', label: 'Members', when: { if: 'app.isActive' } }] })
    await page.getByRole('radio', { name: 'Full' }).click()
    await expect.element(page.getByText('Members', { exact: true }).first()).toBeVisible()
    await page.getByRole('button', { name: 'Who’s reading' }).click()
    await page.getByRole('switch').click()
    await expect.element(page.getByText('no variant holds', { exact: false })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    await page.getByRole('button', { name: 'Any page: add a rule' }).click()
    await expect.poll(() => state.layout.match?.length).toBe(1)
    expect((state.layout.match![0] as { path: string }).path).toBe('app.isActive')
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

  it('marks a repeating section dashed, its head holding how often it fills, and shows a section’s and a slot’s actions as they’re pointed at', async () => {
    await mountLayoutEditor()
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    const sections = () => [...document.querySelectorAll<HTMLElement>('.slots-panel-section')]
    await expect.poll(() => sections().length).toBe(2)
    expect(getComputedStyle(sections()[1]!).borderStyle).toBe('dashed')
    expect(getComputedStyle(sections()[0]!).borderStyle).toBe('solid')
    expect(sections()[1]!.querySelector('.slots-panel-head [role="radiogroup"]')).toBeTruthy()
    await expect.element(page.getByRole('button', { name: 'Add a section' })).toBeVisible()
    const actions = () => sections()[0]!.querySelector<HTMLElement>('.slots-panel-head .slots-panel-actions')!
    await userEvent.hover(page.getByRole('button', { name: 'Add a section' }))
    await expect.poll(() => getComputedStyle(actions()).opacity).toBe('0')
    await userEvent.hover(page.elementLocator(sections()[0]!.querySelector('.slots-panel-head')!))
    await expect.poll(() => getComputedStyle(actions()).opacity).toBe('1')
  })

  it('stacks a repeating section’s slots as columns from its checkbox, the canvas drawing each as one cell', async () => {
    const state = await mountLayoutEditor()
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    const stack = page.getByRole('checkbox', { name: 'Each slot a column, where they sit side by side' })
    await expect.poll(() => document.querySelectorAll('.slots-panel-stack').length).toBe(1)
    await stack.click()
    expect(state.layout.sections[1]).toMatchObject({ repeat: true, stack: true })
    await expect.poll(() => document.querySelectorAll('.layout-canvas-frame [data-slot="card"]').length).toBe(1)
    await stack.click()
    expect(state.layout.sections[1]!.stack).toBeUndefined()
  })

  it('folds the Full width list to start, and remembers it opened', async () => {
    await mountLayoutEditor()
    await page.getByRole('button', { name: 'Slots', exact: true }).first().click()
    const toggle = () => page.getByRole('button', { name: /^Full width/ })
    await expect.element(toggle()).toHaveAttribute('aria-expanded', 'false')
    await toggle().click()
    await expect.element(toggle()).toHaveAttribute('aria-expanded', 'true')
    expect(localStorage.getItem('curlytail-layouts:full-width-open')).toBe('true')
  })

  it('lays a slot’s popover out as plain blocks: the widgets it draws from counted, in Simple how many it takes as a sentence, a variant by its label', async () => {
    await mountLayoutEditor({ ...home(), variants: [{ id: 'members', label: 'Members', when: { if: 'app.isActive' } }] })
    await expect.poll(() => cellOf('side')).toBeTruthy()
    await userEvent.dragAndDrop(insertTile('By its rules'), page.elementLocator(cellOf('side')), { steps: 10 })
    await page.elementLocator(cellOf('side')).click()
    await expect.poll(() => document.querySelector('.slot-fields-from')?.textContent?.replace(/\s+/g, ' ').trim()).toBe('Widgets it draws from1')
    expect(document.querySelector('.slot-fields .editor-section')).toBeNull()
    await page.getByRole('radio', { name: 'Simple' }).click()
    await expect
      .poll(() => document.querySelector('.slot-fields-sentence')?.textContent?.replace(/\s+/g, ' ').trim())
      .toMatch(/^Takes the next .*item$/)
    await page.getByRole('radio', { name: 'Full' }).click()
    await page.getByRole('button', { name: 'Variants' }).click()
    await page.getByRole('group', { name: 'Which variant draws' }).getByRole('button', { name: 'Members' }).click()
    await expect.poll(() => document.querySelector('.layout-variants-card[data-editing]')?.getAttribute('aria-label')).toBe('Members')
    await userEvent.keyboard('{Escape}')
    await page.elementLocator(cellOf('side')).click()
    await expect.element(page.getByText('Editing Members: changes go to the variant', { exact: false })).toBeVisible()
  })

  it('grows a side out of the button that opens it, and drags a panel as its icon and label', async () => {
    await page.viewport(1280, 800)
    await mountLayoutEditor(home(), { transitions: true })
    const button = () => document.querySelector<HTMLElement>('[data-panel-button][aria-pressed="true"]')!
    await expect.poll(() => button()).toBeTruthy()
    const id = button().dataset.panelButton!
    const side = () => document.querySelector(`[data-tour="panel-${id}"]`)?.closest('[data-dock-side]')
    await expect.poll(side).toBeTruthy()
    const animated: Element[] = []
    const animate = Element.prototype.animate
    Element.prototype.animate = function (this: Element, ...given: Parameters<Element['animate']>) {
      if (this.matches('[data-dock-side]')) animated.push(this)
      return animate.apply(this, given)
    }
    document.querySelector<HTMLElement>(`[data-panel-button="${id}"]`)!.click()
    await expect.poll(side).toBeFalsy()
    document.querySelector<HTMLElement>(`[data-panel-button="${id}"]`)!.click()
    await expect.poll(side).toBeTruthy()
    await expect.poll(() => animated.length).toBeGreaterThan(1)
    Element.prototype.animate = animate
    const head = side()!.querySelector<HTMLElement>('.dock-group-head')!
    const at = head.getBoundingClientRect()
    const pointer = (type: string, target: EventTarget, clientX: number, clientY: number) =>
      target.dispatchEvent(new PointerEvent(type, { clientX, clientY, button: 0, bubbles: true, cancelable: true }))
    pointer('pointerdown', head, at.left + 20, at.top + 10)
    pointer('pointermove', window, at.left + 300, at.top + 200)
    await expect.poll(() => document.querySelector('.dock-layout-ghost .dock-layout-ghost-icon')).toBeTruthy()
    pointer('pointerup', window, at.left + 300, at.top + 200)
  })
})
