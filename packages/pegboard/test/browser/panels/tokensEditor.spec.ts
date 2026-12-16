import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import { TokensEditor } from '@/index'
import { mountInApp } from '../mount'
import type { ChangeOptions, Token, TokenValues } from '@/index'

afterEach(() => page.viewport(1280, 900))

const TOKENS: Token[] = [
  { name: 'accent', group: 'Colours', description: 'Links and buttons' },
  { name: 'bg', group: 'Colours' },
  { name: 'radius', group: 'Shape' },
  { name: 'shadow-md', group: 'Shape' },
  { name: 'font-heading', group: 'Type' },
]
const BASE = {
  '--accent': '#c2410c',
  '--bg': '#ffffff',
  '--radius': '8px',
  '--shadow-md': '0px 4px 12px 0px #000000',
  '--font-heading': 'Georgia, serif',
}

async function editor(start: TokenValues = {}, props: Record<string, unknown> = {}) {
  const values = ref(start)
  const changes: (ChangeOptions | undefined)[] = []
  await mountInApp(() =>
    h(TokensEditor, {
      tokens: TOKENS,
      base: BASE,
      keyOf: (name: string) => `--${name}`,
      fonts: ['Inter', 'Lora'],
      scope: 'every page',
      ...props,
      modelValue: values.value,
      'onUpdate:modelValue': (next: TokenValues, opts?: ChangeOptions) => {
        values.value = next
        changes.push(opts)
      },
    }),
  )
  return { values, changes }
}

describe('TokensEditor', () => {
  it('lists the tokens in their groups, each showing the theme’s value until it’s changed', async () => {
    await editor()
    await expect.element(page.getByRole('heading', { name: 'Colours' })).toBeVisible()
    await expect.element(page.getByRole('heading', { name: 'Shape' })).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'accent for every page' })).toHaveAttribute('placeholder', '#c2410c')
    await expect.element(page.getByRole('spinbutton', { name: 'radius for every page' })).toHaveAttribute('placeholder', '8px')
  })

  it('changes a token typed in, under its key, and resets it to the theme’s', async () => {
    const { values } = await editor()
    await page.getByRole('textbox', { name: 'accent for every page' }).fill('#2563eb')
    await userEvent.keyboard('{Tab}')
    await expect.poll(() => values.value).toEqual({ '--accent': '#2563eb' })
    await page.getByRole('button', { name: 'Reset accent' }).click()
    await expect.poll(() => values.value).toEqual({})
  })

  it('steps a size from the theme’s value, and takes a token typed into it', async () => {
    const { values } = await editor()
    await page.getByRole('spinbutton', { name: 'radius for every page' }).click()
    await userEvent.keyboard('{ArrowUp}')
    await expect.poll(() => values.value).toEqual({ '--radius': '9px' })
    await page.getByRole('spinbutton', { name: 'radius for every page' }).fill('var(--round)')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => values.value).toEqual({ '--radius': 'var(--round)' })
  })

  it('splits a colour into light and dark, each half typed or picked, and back to one', async () => {
    const { values } = await editor()
    await page.getByRole('button', { name: 'Separate light and dark bg' }).click()
    await expect.poll(() => values.value).toEqual({ '--bg': 'light-dark(#ffffff, #ffffff)' })
    await page.getByRole('textbox', { name: 'bg in dark' }).fill('#111111')
    await expect.poll(() => values.value).toEqual({ '--bg': 'light-dark(#ffffff, #111111)' })
    await page.getByRole('button', { name: 'Separate light and dark bg' }).click()
    await expect.poll(() => values.value).toEqual({ '--bg': '#ffffff' })
  })

  it('picks a colour from its swatch', async () => {
    const { values } = await editor({}, { swatches: ['#2563eb'] })
    await page.getByRole('button', { name: 'Pick accent' }).click()
    await page.getByRole('button', { name: '#2563eb' }).click()
    await expect.poll(() => values.value).toEqual({ '--accent': '#2563eb' })
  })

  it('suggests the fonts before a font token’s stack', async () => {
    const { values } = await editor()
    await page.getByRole('combobox', { name: 'font-heading for every page' }).click()
    await page.getByRole('option', { name: '"Lora", Georgia, serif' }).click()
    await expect.poll(() => values.value).toEqual({ '--font-heading': '"Lora", Georgia, serif' })
  })

  it('opens a shadow’s editor, starting from the theme’s', async () => {
    const { values } = await editor()
    await page.getByRole('button', { name: 'Edit shadow-md' }).click()
    await page.getByRole('spinbutton', { name: 'Shadow 1 blur' }).fill('20')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => values.value).toEqual({ '--shadow-md': '0px 4px 20px 0px #000000' })
  })

  it('opens a shadow’s editor in a sheet on a phone', async () => {
    await page.viewport(390, 800)
    await editor()
    await page.getByRole('button', { name: 'Edit shadow-md' }).click()
    await expect.element(page.getByRole('dialog', { name: 'shadow-md' })).toBeVisible()
  })

  it('finds tokens by name, and narrows them to those changed', async () => {
    await editor({ '--radius': '4px' })
    await page.getByRole('textbox', { name: 'Find a token' }).fill('ACC')
    await expect.element(page.getByRole('textbox', { name: 'accent for every page' })).toBeVisible()
    await expect.element(page.getByRole('spinbutton', { name: 'radius for every page' })).not.toBeInTheDocument()
    await page.getByRole('textbox', { name: 'Find a token' }).fill('zzz')
    await expect.element(page.getByText('No token matches.')).toBeVisible()
    await page.getByRole('textbox', { name: 'Find a token' }).fill('')
    await page.getByRole('button', { name: '1 changed' }).click()
    await expect.element(page.getByRole('spinbutton', { name: 'radius for every page' })).toBeVisible()
    await expect.element(page.getByRole('textbox', { name: 'accent for every page' })).not.toBeInTheDocument()
  })
})
