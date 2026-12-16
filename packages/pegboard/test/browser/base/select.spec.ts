import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import BaseCombobox from '@/components/base/BaseCombobox/BaseCombobox.vue'
import BaseSelect from '@/components/base/BaseSelect/BaseSelect.vue'
import type { BaseSelectValue } from '@/types/base'
import { mountInApp } from '../mount'

const ALIGN = [
  { label: 'Start', value: 'start' },
  { label: 'Centre', value: 'center' },
  { label: 'End', value: 'end', disabled: true },
]

describe('BaseSelect', () => {
  it('opens its list inside BaseApp, and picks an option clicked', async () => {
    const align = ref<BaseSelectValue>('start')
    await mountInApp(() =>
      h(BaseSelect, {
        items: ALIGN,
        modelValue: align.value,
        'onUpdate:modelValue': (next?: BaseSelectValue) => (align.value = next!),
        'aria-label': 'Align',
      }),
    )
    const select = page.getByRole('combobox', { name: 'Align' })
    await expect.element(select).toHaveTextContent('Start')
    await select.click()
    await expect.element(page.getByRole('option', { name: 'End' })).toHaveAttribute('data-disabled')
    expect(document.querySelector('.editor-app')!.contains(page.getByRole('listbox').element())).toBe(true)
    await page.getByRole('option', { name: 'Centre' }).click()
    expect(align.value).toBe('center')
    await expect.element(select).toHaveTextContent('Centre')
  })

  it('is picked from with the keyboard, the focus back on it once closed', async () => {
    const align = ref<BaseSelectValue>('start')
    await mountInApp(() =>
      h(BaseSelect, {
        items: ALIGN,
        modelValue: align.value,
        'onUpdate:modelValue': (next?: BaseSelectValue) => (align.value = next!),
        'aria-label': 'Align',
      }),
    )
    page.getByRole('combobox', { name: 'Align' }).element().focus()
    await userEvent.keyboard('{Enter}')
    await expect.element(page.getByRole('option', { name: 'Start' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('option', { name: 'Centre' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(align.value).toBe('center')
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    expect(document.activeElement).toBe(page.getByRole('combobox', { name: 'Align' }).element())
  })

  it('names its list’s parts’ classes, and is sized and filled by the custom properties set around it', async () => {
    const dense = '--base-select-height: 1.5rem; --base-select-soft-background: rgb(1, 2, 3)'
    await mountInApp(() =>
      h(
        'div',
        { style: dense },
        h(BaseSelect, { items: ALIGN, modelValue: 'start', variant: 'soft', 'aria-label': 'Align', ui: { itemLabel: 'align-label' } }),
      ),
    )
    const select = page.getByRole('combobox', { name: 'Align' })
    await expect.element(select).toBeVisible()
    const button = getComputedStyle(select.element())
    expect([button.height, button.backgroundColor]).toEqual(['24px', 'rgb(1, 2, 3)'])
    await select.click()
    await expect.element(page.getByRole('option', { name: 'Centre' })).toBeVisible()
    expect(page.getByRole('option', { name: 'Centre' }).element().querySelector('.align-label')).not.toBeNull()
  })
})

describe('BaseCombobox', () => {
  const FONTS = [
    { label: 'Inter', value: 'inter', description: 'A sans for screens' },
    { label: 'Geist', value: 'geist' },
    { label: 'Fraunces', value: 'fraunces' },
  ]

  it('opens from its button to a search that keeps the options matching what’s typed, and picks one', async () => {
    const font = ref<BaseSelectValue>()
    await mountInApp(() =>
      h(BaseCombobox, {
        items: FONTS,
        placeholder: 'Pick a font',
        modelValue: font.value,
        'onUpdate:modelValue': (next?: BaseSelectValue | BaseSelectValue[]) => (font.value = next as string),
        'aria-label': 'Font',
        class: 'font-picker',
      }),
    )
    const button = page.getByRole('button', { name: 'Font' })
    await expect.element(button).toHaveTextContent('Pick a font')
    await expect.element(button).toHaveClass('font-picker')
    await button.click()
    const search = page.getByRole('combobox')
    await expect.element(search).toHaveFocus()
    await search.fill('in')
    await expect.element(page.getByRole('option', { name: 'Inter A sans for screens' })).toBeVisible()
    await expect.element(page.getByRole('option', { name: 'Geist' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    expect(font.value).toBe('inter')
    await expect.element(button).toHaveTextContent('Inter')
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
  })

  it('empties what was typed once its list has closed, not while it closes', async () => {
    const search = ref('')
    let listShownWhenEmptied: boolean | undefined
    const typed = (next: string) => {
      if (!next) listShownWhenEmptied = document.querySelector('[role="listbox"]') !== null
      search.value = next
    }
    await mountInApp(() => h(BaseCombobox, { items: FONTS, searchTerm: search.value, 'onUpdate:searchTerm': typed, 'aria-label': 'Font' }))
    await page.getByRole('button', { name: 'Font' }).click()
    await page.getByRole('combobox').fill('in')
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    await expect.poll(() => search.value).toBe('')
    expect(listShownWhenEmptied).toBe(false)
  })

  it('says when nothing matches, and shows a value no option has as it is', async () => {
    await mountInApp(() => h(BaseCombobox, { items: FONTS, modelValue: 'comic', 'aria-label': 'Font' }))
    const button = page.getByRole('button', { name: 'Font' })
    await expect.element(button).toHaveTextContent('comic')
    await button.click()
    await page.getByRole('combobox').fill('zzz')
    await expect.element(page.getByText('Nothing matches.')).toBeVisible()
  })

  it('offers what’s typed as an option of its own, at the top, saying so when it’s picked', async () => {
    const created = vi.fn()
    const search = ref('')
    await mountInApp(() =>
      h(BaseCombobox, {
        items: FONTS,
        createItem: { position: 'top', when: 'always' },
        searchTerm: search.value,
        'onUpdate:searchTerm': (next: string) => (search.value = next),
        onCreate: created,
        'aria-label': 'Font',
      }),
    )
    await page.getByRole('button', { name: 'Font' }).click()
    await page.getByRole('combobox').fill('Inter Display')
    expect(search.value).toBe('Inter Display')
    const options = page.getByRole('option')
    await expect.element(options.first()).toHaveTextContent('Create “Inter Display”')
    await options.first().click()
    expect(created).toHaveBeenCalledWith('Inter Display')
  })

  it('picks several, when it’s multiple, ticking each and listing them on its button', async () => {
    const fonts = ref<BaseSelectValue[]>([])
    await mountInApp(() =>
      h(BaseCombobox, {
        items: FONTS,
        multiple: true,
        modelValue: fonts.value,
        'onUpdate:modelValue': (next?: BaseSelectValue | BaseSelectValue[]) => (fonts.value = next as BaseSelectValue[]),
        'aria-label': 'Fonts',
      }),
    )
    const button = page.getByRole('button', { name: 'Fonts' })
    await button.click()
    await page.getByRole('option', { name: 'Inter' }).click()
    await page.getByRole('option', { name: 'Geist' }).click()
    expect(fonts.value).toEqual(['inter', 'geist'])
    await expect.element(page.getByRole('option', { name: 'Geist' })).toHaveAttribute('aria-selected', 'true')
    await expect.element(button).toHaveTextContent('Inter, Geist')
  })
})
