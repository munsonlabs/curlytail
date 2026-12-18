import { describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import type { Definition } from '@curlytail/core'
import { starterComponents } from '@curlytail/core/starter'
import { card, kit, quote, samples } from '../fixtures'
import { mountEditor } from './mountEditor'

const byline: Definition = {
  version: 2,
  kind: 'component',
  id: 'byline',
  name: 'Byline',
  props: {},
  root: { id: 'by', type: 'Text', props: { text: 'By a reporter' } },
}
const withByline: Definition = { ...card, root: { ...card.root, children: [...(card.root.children ?? []), { id: 'credit', type: 'byline' }] } }
const metaRow = starterComponents.find((component) => component.id === 'meta-row')!

const groupLabels = () =>
  [...document.querySelectorAll('.identity-bar-palette [data-slot="label"]')]
    .filter((label) => !label.closest('[data-slot="footer"]'))
    .map((label) => label.textContent)
const suffixOf = (name: string) =>
  page
    .getByRole('option', { name: new RegExp(`^${name}`) })
    .element()
    .querySelector('[data-slot="itemLabelSuffix"]')?.textContent

describe('the widget switcher, in a browser', () => {
  it('groups the widgets, their components and the starter ones, saying how much each component is used', async () => {
    await mountEditor({ kit, widgets: [withByline, quote, byline, metaRow], samples })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.element(page.getByRole('option', { name: /Byline/ })).toBeVisible()
    expect(groupLabels()).toEqual(['Widgets · 2', 'Components · 1', 'Starter components · 1'])
    expect(suffixOf('Byline')).toBe('used by 1')
    expect(suffixOf('Meta row')).toBe('unused')
  })

  it('won’t delete a component a widget draws, saying which, and deletes one nothing draws', async () => {
    const { mounted } = await mountEditor({ kit, widgets: [withByline, quote, byline, metaRow], samples })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('option', { name: /Byline/ }).click()
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: /^More for / }).click()
    const remove = page.getByRole('menuitem', { name: /Delete this component/ })
    await expect.element(remove).toHaveAttribute('aria-disabled', 'true')
    expect(remove.element().querySelector('[data-slot="itemDescription"]')!.textContent!.trim()).toBe('Still in card: take it out first.')
    await userEvent.keyboard('{Escape}')
    await page.getByRole('option', { name: /Meta row/ }).click()
    await page.getByRole('button', { name: 'Widgets' }).click()
    await page.getByRole('button', { name: /^More for / }).click()
    await page.getByRole('menuitem', { name: /Delete this component/ }).click()
    await expect.poll(() => mounted.widgets.map((widget) => widget.id)).toEqual(['card', 'quote', 'byline'])
  })

  it('says which widgets a page draws as its parts', async () => {
    await mountEditor({ kit, widgets: [card, quote], samples, kept: { quote: 'header' } })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.element(page.getByRole('option', { name: /quote/ })).toBeVisible()
    expect(suffixOf('quote')).toBe('part of the page: header')
  })

  it('says what each widget draws, or which widget before it takes all its data', async () => {
    const later = { ...card, id: 'later', name: 'Later card' }
    await mountEditor({ kit, widgets: [card, quote, later], samples })
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.element(page.getByRole('option', { name: /^card/ })).toBeVisible()
    expect([suffixOf('card'), suffixOf('quote'), suffixOf('Later card')]).toEqual(['article', 'any data', 'never picked: card first'])
  })

  it('keeps the widget’s ⋯, New and Not published yet in the foot of the list its name opens, a component’s name marked', async () => {
    await mountEditor({ kit, widgets: [withByline, byline], samples })
    await expect.element(page.getByRole('button', { name: /^More for / })).not.toBeInTheDocument()
    await page.getByRole('button', { name: 'Widgets' }).click()
    await expect.element(page.getByPlaceholder('Find a widget or component…')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'New widget or component' })).toBeVisible()
    await expect.element(page.getByRole('button', { name: /^More for / })).toBeVisible()
    await userEvent.keyboard('zebra')
    await expect.element(page.getByText('Nothing called “zebra”.')).toBeVisible()
    await userEvent.fill(page.getByPlaceholder('Find a widget or component…'), 'Byline')
    await page.getByRole('option', { name: /Byline/ }).click()
    await expect.poll(() => document.querySelector('.identity-bar-name [data-slot="leadingIcon"]')).toBeTruthy()
  })
})
