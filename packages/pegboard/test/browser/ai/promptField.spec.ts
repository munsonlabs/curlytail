import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import PromptField from '@/components/ai/PromptField/PromptField.vue'
import type { PromptFieldProps } from '@/components/ai/PromptField/scripts/PromptField.types'
import PromptSuggestions from '@/components/ai/PromptSuggestions/PromptSuggestions.vue'
import { sizesOf, WIDTHS } from '../boxes'
import { mountInApp } from '../mount'

afterEach(() => page.viewport(1280, 900))

async function mountPrompt(props: Record<string, unknown> = {}) {
  const text = ref('')
  const sent: string[] = []
  const stopped: true[] = []
  await mountInApp(() =>
    h(
      PromptField,
      {
        modelValue: text.value,
        'onUpdate:modelValue': (value: string) => (text.value = value),
        label: 'What to make',
        action: 'Make it',
        onSend: (asked: string) => sent.push(asked),
        onStop: () => stopped.push(true),
        ...props,
      },
      { after: () => h(PromptSuggestions, { items: ['A quote card'], onPick: (picked: string) => (text.value = picked) }) },
    ),
  )
  return { text, sent, stopped }
}

describe('PromptField, as a person uses it', () => {
  it('sends what’s typed with ⌘↵ and clears it; Enter alone is a new line', async () => {
    const { text, sent } = await mountPrompt()
    const field = page.getByRole('textbox', { name: 'What to make' })
    await field.click()
    await userEvent.keyboard('A card{Enter}for scores')
    expect(text.value).toBe('A card\nfor scores')
    await userEvent.keyboard('{Meta>}{Enter}{/Meta}')
    expect(sent).toEqual(['A card\nfor scores'])
    await expect.element(field).toHaveValue('')
  })

  it('sends with Ctrl+↵ too, and with its button', async () => {
    const { sent } = await mountPrompt()
    await page.getByRole('textbox', { name: 'What to make' }).fill('A quote card')
    await userEvent.keyboard('{Control>}{Enter}{/Control}')
    await page.getByRole('textbox', { name: 'What to make' }).fill('A video card')
    await page.getByRole('button', { name: /Make it/ }).click()
    expect(sent).toEqual(['A quote card', 'A video card'])
  })

  it('fills the field with a suggestion picked', async () => {
    await mountPrompt()
    await page.getByRole('button', { name: 'A quote card' }).click()
    await expect.element(page.getByRole('textbox', { name: 'What to make' })).toHaveValue('A quote card')
    await expect.element(page.getByRole('button', { name: /Make it/ })).toBeEnabled()
  })

  it('is Stop while it runs, and sends nothing more', async () => {
    const { sent, stopped } = await mountPrompt({ running: true })
    await expect.element(page.getByRole('button', { name: /Make it/ })).not.toBeInTheDocument()
    await page.getByRole('textbox', { name: 'What to make' }).fill('Another')
    await userEvent.keyboard('{Meta>}{Enter}{/Meta}')
    await page.getByRole('button', { name: 'Stop' }).click()
    expect([sent, stopped]).toEqual([[], [true]])
  })
})

describe('PromptField, standing in while what asks loads', () => {
  const SHAPES: PromptFieldProps[] = [{ variant: 'card' }, { variant: 'inline' }, { variant: 'card', single: true }]

  it.each(WIDTHS)('is the box it will be, as a card, inline and on one line, %s', async (_, width) => {
    await page.viewport(width, 900)
    await mountInApp(() =>
      SHAPES.flatMap((shape) => [
        h('div', { class: 'loading', style: 'max-width: 40rem' }, h(PromptField, { ...shape, loading: true })),
        h('div', { class: 'drawn', style: 'max-width: 40rem' }, h(PromptField, { ...shape, label: 'What to make', action: 'Make it' })),
      ]),
    )
    await expect.element(page.getByRole('textbox', { name: 'What to make' }).first()).toBeVisible()
    const loading = sizesOf('.loading > .prompt-field')
    expect(loading).toHaveLength(3)
    expect(loading).toEqual(sizesOf('.drawn > .prompt-field'))
  })

  it('has nothing to type in or press, a bar where each will be, and is busy', async () => {
    await mountInApp(() => h(PromptField, { loading: true, label: 'What to make' }))
    const form = document.querySelector('.prompt-field')!
    expect(form.getAttribute('aria-busy')).toBe('true')
    expect(page.getByRole('textbox').query()).toBeNull()
    expect(page.getByRole('button').query()).toBeNull()
    expect(form.querySelectorAll('.base-skeleton')).toHaveLength(3)
  })
})
