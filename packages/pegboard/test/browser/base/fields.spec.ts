import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import BaseFormField from '@/components/base/BaseFormField/BaseFormField.vue'
import BaseInput from '@/components/base/BaseInput/BaseInput.vue'
import BaseInputNumber from '@/components/base/BaseInputNumber/BaseInputNumber.vue'
import BaseSlider from '@/components/base/BaseSlider/BaseSlider.vue'
import BaseTextarea from '@/components/base/BaseTextarea/BaseTextarea.vue'
import { mountInApp } from '../mount'

describe('BaseInput', () => {
  it('takes what’s typed, its attributes and listeners on the input itself', async () => {
    const text = ref('')
    const keydown = vi.fn()
    await mountInApp(() =>
      h(BaseInput, {
        modelValue: text.value,
        'onUpdate:modelValue': (next?: string | number | null) => (text.value = String(next ?? '')),
        icon: 'i-lucide-search',
        placeholder: 'Find a token',
        'aria-label': 'Find a token',
        class: 'tokens-search',
        onKeydown: keydown,
      }),
    )
    const field = page.getByRole('textbox', { name: 'Find a token' })
    await field.fill('radius')
    await userEvent.keyboard('{Enter}')
    expect(text.value).toBe('radius')
    expect(keydown).toHaveBeenCalled()
    expect(field.element().closest('.tokens-search')).not.toBeNull()
    expect(document.querySelector('.tokens-search [data-slot="leadingIcon"]')).not.toBeNull()
  })

  it('takes its style on the box around it, names its parts’ classes by `ui`, and gives its input as `el` to focus', async () => {
    const field = ref<{ el: HTMLInputElement; focus: () => void }>()
    await mountInApp(() =>
      h(BaseInput, {
        ref: field,
        'aria-label': 'Family',
        icon: 'i-lucide-link',
        style: { fontStyle: 'italic' },
        ui: { root: 'family-root', base: 'family-base', leading: 'family-leading', leadingIcon: 'family-icon' },
      }),
    )
    const input = page.getByRole('textbox', { name: 'Family' })
    await expect.element(input).toHaveClass('family-base')
    expect((document.querySelector('.family-root') as HTMLElement).style.fontStyle).toBe('italic')
    await expect.element(input).toHaveStyle({ fontStyle: 'italic' })
    expect(document.querySelector('.family-leading .family-icon')).not.toBeNull()
    expect(field.value!.el).toBe(input.element())
    field.value!.focus()
    await expect.element(input).toHaveFocus()
  })

  it('is sized and filled by the custom properties set around it', async () => {
    const dense = '--base-input-height: 1.5rem; --base-input-soft-background: rgb(1, 2, 3)'
    await mountInApp(() => h('div', { style: dense }, h(BaseInput, { 'aria-label': 'Name', variant: 'soft' })))
    await expect.element(page.getByRole('textbox', { name: 'Name' })).toBeVisible()
    const input = getComputedStyle(page.getByRole('textbox', { name: 'Name' }).element())
    expect([input.height, input.backgroundColor]).toEqual(['24px', 'rgb(1, 2, 3)'])
  })

  it('is focused once drawn, when it says so', async () => {
    await mountInApp(() => h(BaseInput, { autofocus: true, 'aria-label': 'Name' }))
    await expect.element(page.getByRole('textbox', { name: 'Name' })).toHaveFocus()
  })
})

describe('BaseTextarea', () => {
  it('grows with what’s typed, up to its most rows', async () => {
    const text = ref('')
    await mountInApp(() =>
      h(BaseTextarea, {
        modelValue: text.value,
        'onUpdate:modelValue': (next?: string | null) => (text.value = next ?? ''),
        rows: 2,
        maxrows: 4,
        autoresize: true,
        'aria-label': 'Prompt',
      }),
    )
    const field = page.getByRole('textbox', { name: 'Prompt' })
    expect((field.element() as HTMLTextAreaElement).rows).toBe(2)
    await field.fill('one\ntwo\nthree')
    await expect.poll(() => (field.element() as HTMLTextAreaElement).rows).toBe(3)
    await field.fill('1\n2\n3\n4\n5\n6\n7')
    await expect.poll(() => (field.element() as HTMLTextAreaElement).rows).toBe(4)
  })
})

describe('BaseFormField', () => {
  it('labels the field in it, and describes it by its description and its error', async () => {
    await mountInApp(() =>
      h(BaseFormField, { label: 'Id', description: 'What the page is found by.', error: 'That id is taken.' }, () => h(BaseInput)),
    )
    const field = page.getByRole('textbox', { name: 'Id' })
    await expect.element(field).toHaveAccessibleDescription('What the page is found by. That id is taken.')
    await expect.element(field).toHaveAttribute('aria-invalid', 'true')
  })

  it('is described by its hint too, and sizes the field in it that has no size of its own', async () => {
    await mountInApp(() => [
      h(BaseFormField, { label: 'Rows', hint: 'At least one', size: 'xs' }, () => h(BaseInput)),
      h(BaseFormField, { label: 'Columns', size: 'xs' }, () => h(BaseInput, { size: 'lg' })),
    ])
    const rows = page.getByRole('textbox', { name: 'Rows' })
    await expect.element(rows).toHaveAccessibleDescription('At least one')
    expect(rows.element().closest('[data-slot="root"]')?.getAttribute('data-size')).toBe('xs')
    expect(page.getByRole('textbox', { name: 'Columns' }).element().closest('[data-slot="root"]')?.getAttribute('data-size')).toBe('lg')
  })

  it('takes a class for each of its parts, and its words’ size from around it', async () => {
    await mountInApp(() =>
      h(
        'div',
        { style: '--base-form-field-font-size: 10px' },
        h(BaseFormField, { label: 'Id', error: 'That id is taken.', ui: { label: 'id-label', error: 'id-error' } }, () => h(BaseInput)),
      ),
    )
    await expect.element(page.getByText('Id', { exact: true })).toHaveClass('id-label')
    const error = page.getByText('That id is taken.')
    await expect.element(error).toHaveClass('id-error')
    expect(getComputedStyle(error.element()).fontSize).toBe('10px')
  })

  it('horizontal, puts its label in a 12rem column beside the field once it has 40rem, and stacks them when narrower', async () => {
    const field = (width: string, label: string) =>
      h(
        'div',
        { style: `width: ${width}` },
        h(BaseFormField, { label, description: 'Where it opens.', icon: 'i-lucide-house', orientation: 'horizontal' }, () => h(BaseInput)),
      )
    await mountInApp(() => [field('720px', 'Wide'), field('400px', 'Narrow')])
    const wide = page.getByRole('textbox', { name: 'Wide' })
    const narrow = page.getByRole('textbox', { name: 'Narrow' })
    await expect.element(wide).toHaveAccessibleDescription('Where it opens.')
    const wrapperOf = (input: Element) => input.closest('.base-form-field')!.querySelector('[data-slot="wrapper"]')!
    const wideLabel = wrapperOf(wide.element()).getBoundingClientRect()
    const wideInput = wide.element().getBoundingClientRect()
    expect(wideLabel.width).toBe(192)
    expect(wideInput.left).toBeGreaterThan(wideLabel.right)
    expect(Math.abs(wideInput.top - wideLabel.top)).toBeLessThan(8)
    const narrowLabel = wrapperOf(narrow.element()).getBoundingClientRect()
    expect(narrow.element().getBoundingClientRect().top).toBeGreaterThan(narrowLabel.bottom - 1)
    expect(wrapperOf(narrow.element()).querySelector('[data-slot="icon"]')).not.toBeNull()
  })
})

describe('BaseSlider', () => {
  it('moves by its step with the arrows, its thumb named by its aria-label, saying when it’s let go', async () => {
    const value = ref(2)
    const changed = vi.fn()
    await mountInApp(() =>
      h(BaseSlider, {
        modelValue: value.value,
        'onUpdate:modelValue': (next?: number | number[]) => (value.value = next as number),
        min: 0,
        max: 5,
        'aria-label': 'Gap',
        onChange: changed,
      }),
    )
    const thumb = page.getByRole('slider', { name: 'Gap' })
    await expect.element(thumb).toHaveAttribute('aria-valuenow', '2')
    thumb.element().focus()
    await userEvent.keyboard('{ArrowRight}')
    expect(value.value).toBe(3)
    expect(changed).toHaveBeenCalledWith(3)
  })

  it('names its parts’ classes, and is sized by the custom properties set around it', async () => {
    await mountInApp(() =>
      h('div', { style: '--base-slider-thumb-size: 0.5rem' }, h(BaseSlider, { modelValue: 2, 'aria-label': 'Gap', ui: { track: 'gap-track' } })),
    )
    await expect.element(page.getByRole('slider', { name: 'Gap' })).toBeVisible()
    expect(getComputedStyle(page.getByRole('slider', { name: 'Gap' }).element()).width).toBe('8px')
    expect(document.querySelector('.gap-track [data-slot="range"]')).not.toBeNull()
  })
})

describe('BaseInputNumber', () => {
  it('steps with its buttons within its least and most, takes what’s typed, and is nothing once emptied', async () => {
    const columns = ref<number | null | undefined>(1)
    await mountInApp(() =>
      h(BaseInputNumber, {
        modelValue: columns.value,
        'onUpdate:modelValue': (next?: number | null) => (columns.value = next),
        min: 1,
        max: 12,
        placeholder: 'All',
        'aria-label': 'Columns',
      }),
    )
    await page.getByRole('button', { name: 'Increment' }).click()
    expect(columns.value).toBe(2)
    await page.getByRole('button', { name: 'Decrement' }).click()
    await expect.element(page.getByRole('button', { name: 'Decrement' })).toBeDisabled()
    expect(columns.value).toBe(1)
    const field = page.getByRole('spinbutton', { name: 'Columns' })
    await field.fill('7')
    await userEvent.keyboard('{Enter}')
    expect(columns.value).toBe(7)
    await field.fill('')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => columns.value ?? undefined).toBeUndefined()
  })

  it('is sized and filled by the custom properties set around it', async () => {
    const dense = '--base-input-number-height: 1.5rem; --base-input-number-soft-background: rgb(1, 2, 3)'
    await mountInApp(() => h('div', { style: dense }, h(BaseInputNumber, { modelValue: 3, variant: 'soft', 'aria-label': 'Columns' })))
    await expect.element(page.getByRole('spinbutton', { name: 'Columns' })).toBeVisible()
    const field = getComputedStyle(page.getByRole('spinbutton', { name: 'Columns' }).element())
    expect([field.height, field.backgroundColor]).toEqual(['24px', 'rgb(1, 2, 3)'])
  })
})
