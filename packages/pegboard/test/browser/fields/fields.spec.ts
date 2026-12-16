import { afterEach, describe, expect, it } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref, type Component } from 'vue'
import NumberField from '@/components/fields/NumberField/NumberField.vue'
import ShadowEditor from '@/components/fields/ShadowEditor/ShadowEditor.vue'
import GradientEditor from '@/components/fields/GradientEditor/GradientEditor.vue'
import FontPicker from '@/components/fields/FontPicker/FontPicker.vue'
import InspectorRow from '@/components/fields/InspectorRow/InspectorRow.vue'
import ColourField from '@/components/fields/ColourField/ColourField.vue'
import IconPicker from '@/components/fields/IconPicker/IconPicker.vue'
import { cameToRest } from '../animations'
import { mountInApp } from '../mount'
import type { ChangeOptions } from '@/types/fields'

afterEach(() => page.viewport(1280, 900))

/**
 * A press on `element` dragged across by each of `moves` (px from where it started), each with `keys` held, then
 * let go: what a pointer does, as events.
 */
function drag(element: Element, moves: number[], keys: PointerEventInit = {}) {
  const { left, top } = element.getBoundingClientRect()
  const at = (dx: number) => ({ bubbles: true, button: 0, clientX: left + 4 + dx, clientY: top + 4, pointerId: 1, isPrimary: true, ...keys })
  element.dispatchEvent(new PointerEvent('pointerdown', at(0)))
  for (const dx of moves) window.dispatchEvent(new PointerEvent('pointermove', at(dx)))
  window.dispatchEvent(new PointerEvent('pointerup', at(moves.at(-1) ?? 0)))
}

async function withModel(component: Component, start: unknown, props: Record<string, unknown> = {}) {
  const value = ref(start)
  const changes: (ChangeOptions | undefined)[] = []
  await mountInApp(() =>
    h(component, {
      ...props,
      modelValue: value.value,
      'onUpdate:modelValue': (next: unknown, opts?: ChangeOptions) => {
        value.value = next
        changes.push(opts)
      },
    }),
  )
  return { value, changes }
}

describe('NumberField', () => {
  it('changes as its label is dragged, ten steps at a time with Shift, as one undo step', async () => {
    const { value, changes } = await withModel(NumberField, '10px', { label: 'X', units: ['px'] })
    drag(page.getByText('X', { exact: true }).element(), [6, 12, 18])
    await expect.poll(() => value.value).toBe('13px')
    expect(changes).toEqual([undefined, { record: false }, { record: false }])
    drag(page.getByText('X', { exact: true }).element(), [-6], { shiftKey: true })
    await expect.poll(() => value.value).toBe('3px')
  })

  it('takes a sum typed in, and steps with the keyboard', async () => {
    const { value } = await withModel(NumberField, 4, { label: 'Gap', min: 0 })
    const input = page.getByRole('spinbutton', { name: 'Gap' })
    await input.fill('12+4')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe(16)
    await userEvent.keyboard('{Shift>}{ArrowDown}{/Shift}')
    await expect.poll(() => value.value).toBe(6)
  })
})

describe('ShadowEditor', () => {
  it('edits a layer’s blur, makes it inner, adds and removes layers, as CSS', async () => {
    const { value } = await withModel(ShadowEditor, '0 4px 12px #000')
    const blur = page.getByRole('spinbutton', { name: 'Shadow 1 blur' })
    await blur.fill('20')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe('0 4px 20px 0 #000')
    await page.getByRole('radio', { name: 'Inner' }).click()
    await expect.poll(() => value.value).toBe('inset 0 4px 20px 0 #000')
    await page.getByRole('button', { name: 'Add shadow' }).click()
    await expect.poll(() => value.value).toBe('inset 0 4px 20px 0 #000, 0px 4px 12px 0px rgba(0, 0, 0, 0.15)')
    await page.getByRole('button', { name: 'Remove shadow 1' }).click()
    await expect.poll(() => value.value).toBe('0px 4px 12px 0px rgba(0, 0, 0, 0.15)')
  })

  it('says when it can’t read a shadow, and starts again', async () => {
    const { value } = await withModel(ShadowEditor, '4px red blue')
    await expect.element(page.getByText('This shadow can’t be edited here')).toBeVisible()
    await page.getByRole('button', { name: 'Start again' }).click()
    await expect.poll(() => value.value).toBe('0px 4px 12px 0px rgba(0, 0, 0, 0.15)')
  })

  it('picks a layer’s colour in a sheet on a phone', async () => {
    await page.viewport(390, 844)
    const { value } = await withModel(ShadowEditor, '0 4px 12px #000', { swatches: ['#2563eb'] })
    await page.getByRole('button', { name: 'Shadow 1 colour' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Shadow 1 colour' })).toBeVisible()
    await cameToRest('.editor-sheet')
    await page.getByRole('button', { name: '#2563eb' }).click()
    await expect.poll(() => value.value).toBe('0 4px 12px 0 #2563eb')
  })
})

describe('GradientEditor', () => {
  const START = 'linear-gradient(90deg, #000000 0%, #ffffff 100%)'

  it('drags a stop along the bar, as one undo step', async () => {
    const { value, changes } = await withModel(GradientEditor, START)
    const bar = document.querySelector('.gradient-bar')!
    const first = page.getByRole('slider', { name: 'Stop 1, #000000' }).element()
    const width = bar.getBoundingClientRect().width
    drag(first, [width * 0.1, width * 0.25])
    await expect.poll(() => value.value).toMatch(/^linear-gradient\(90deg, #000000 2\d(\.\d)?%, #ffffff 100%\)$/)
    expect(changes).toEqual([undefined, { record: false }])
  })

  it('adds a stop where the bar is clicked, its colour the gradient’s there', async () => {
    const { value } = await withModel(GradientEditor, START)
    const bar = document.querySelector('.gradient-bar')!
    const { left, width, top } = bar.getBoundingClientRect()
    bar.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: left + width / 2, clientY: top + 4 }))
    await expect.poll(() => value.value).toBe('linear-gradient(90deg, #000000 0%, #808080 50%, #ffffff 100%)')
  })

  it('adds no stop for Enter or Space on a stop', async () => {
    const { value } = await withModel(GradientEditor, START)
    ;(page.getByRole('slider', { name: 'Stop 1, #000000' }).element() as HTMLElement).focus()
    await userEvent.keyboard(' {Enter}{ArrowRight}')
    await expect.poll(() => value.value).toBe('linear-gradient(90deg, #000000 1%, #ffffff 100%)')
  })

  it('adds a stop where the bar is clicked after a stop was dragged and let go off it', async () => {
    const { value } = await withModel(GradientEditor, START)
    const bar = document.querySelector('.gradient-bar')!
    const { width } = bar.getBoundingClientRect()
    drag(page.getByRole('slider', { name: 'Stop 1, #000000' }).element(), [width * 0.1, width * 0.25, width * 2])
    await expect.poll(() => value.value).toContain('#000000 100%')
    await userEvent.click(bar, { position: { x: width / 2, y: 4 } })
    await expect.poll(() => String(value.value).match(/%/g)?.length).toBe(3)
  })

  it('moves a stop with the arrows past another, keeping it in focus, and Delete takes it away', async () => {
    const { value } = await withModel(GradientEditor, 'linear-gradient(90deg, #000000 0%, #ff0000 45%, #ffffff 50%)')
    await page.getByRole('slider', { name: 'Stop 2, #ff0000' }).click()
    await userEvent.keyboard('{Shift>}{ArrowRight}{/Shift}')
    await expect.poll(() => value.value).toBe('linear-gradient(90deg, #000000 0%, #ffffff 50%, #ff0000 55%)')
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Stop 3, #ff0000')
    await userEvent.keyboard('{Delete}')
    await expect.poll(() => value.value).toBe('linear-gradient(90deg, #000000 0%, #ffffff 50%)')
  })

  it('switches to radial and back, and takes an angle typed', async () => {
    const { value } = await withModel(GradientEditor, START)
    await page.getByRole('radio', { name: 'Radial' }).click()
    await expect.poll(() => value.value).toBe('radial-gradient(circle, #000000 0%, #ffffff 100%)')
    await page.getByRole('radio', { name: 'Ellipse' }).click()
    await expect.poll(() => value.value).toBe('radial-gradient(ellipse, #000000 0%, #ffffff 100%)')
    await page.getByRole('radio', { name: 'Linear' }).click()
    await page.getByRole('spinbutton', { name: 'Angle' }).fill('45')
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe('linear-gradient(45deg, #000000 0%, #ffffff 100%)')
  })

  it('says when it can’t read a gradient, and starts again', async () => {
    const { value } = await withModel(GradientEditor, 'conic-gradient(red, blue)')
    await expect.element(page.getByText('This gradient can’t be edited here')).toBeVisible()
    await page.getByRole('button', { name: 'Start again' }).click()
    await expect.poll(() => value.value).toBe(START)
  })
})

describe('FontPicker', () => {
  const FONTS = ['Georgia', { name: 'System', stack: 'system-ui, sans-serif' }, 'Courier New']

  it('searches the fonts as you type, and picks one with the keys', async () => {
    const { value } = await withModel(FontPicker, 'Georgia', { fonts: FONTS })
    await page.getByRole('button', { name: 'Font: Georgia' }).click()
    await expect.element(page.getByRole('option', { name: 'Courier New' })).toBeVisible()
    await expect.poll(() => document.activeElement?.getAttribute('aria-label')).toBe('Search fonts')
    await userEvent.keyboard('sys')
    await expect.element(page.getByRole('option', { name: 'Georgia' })).not.toBeInTheDocument()
    await userEvent.keyboard('{Enter}')
    await expect.poll(() => value.value).toBe('system-ui, sans-serif')
    await expect.element(page.getByRole('button', { name: 'Font: System' })).toBeVisible()
  })

  it('draws each font in itself, and says when none is found', async () => {
    await withModel(FontPicker, '', { fonts: FONTS })
    await page.getByRole('button', { name: 'Font: Pick a font' }).click()
    expect(page.getByRole('option', { name: 'Courier New' }).element().style.fontFamily.replace(/"/g, '')).toBe('Courier New')
    await userEvent.keyboard('zapf')
    await expect.element(page.getByText('No font is called “zapf”.')).toBeVisible()
  })

  it('comes up in a sheet on a phone, a tap picking', async () => {
    await page.viewport(390, 844)
    const { value } = await withModel(FontPicker, 'Georgia', { fonts: FONTS })
    await page.getByRole('button', { name: 'Font: Georgia' }).click()
    await expect.element(page.getByRole('dialog', { name: 'Font' })).toBeVisible()
    await cameToRest('.editor-sheet')
    await page.getByRole('option', { name: 'Courier New' }).click()
    await expect.poll(() => value.value).toBe('Courier New')
  })
})

describe('InspectorRow', () => {
  it('changes its value as its label is dragged, and resets it', async () => {
    const value = ref(8)
    let from = 0
    await mountInApp(() =>
      h(
        InspectorRow,
        {
          label: 'Gap',
          scrubbable: true,
          value: value.value,
          defaultValue: 8,
          'onScrub-start': () => (from = value.value),
          onScrub: (steps) => (value.value = from + steps),
          onReset: () => (value.value = 8),
        },
        { default: ({ id }: { id: string }) => h('input', { id, value: value.value, readonly: true }) },
      ),
    )
    drag(page.getByText('Gap', { exact: true }).element(), [6, 12, 18])
    await expect.poll(() => value.value).toBe(11)
    await page.getByRole('button', { name: 'Reset Gap' }).click()
    expect(value.value).toBe(8)
    await expect.element(page.getByRole('button', { name: 'Reset Gap' })).not.toBeInTheDocument()
  })

  it('says it’s mixed till a value’s set, the keyboard opening its field', async () => {
    const values = ref([4, 12])
    await mountInApp(() =>
      h(
        InspectorRow,
        { label: 'Radius', mixed: values.value[0] !== values.value[1] },
        {
          default: ({ id }: { id: string }) =>
            h('input', {
              id,
              'aria-label': 'Radius',
              onChange: (event: Event) =>
                (values.value = [Number((event.target as HTMLInputElement).value), Number((event.target as HTMLInputElement).value)]),
            }),
        },
      ),
    )
    await page.getByRole('button', { name: 'Radius: Mixed' }).click()
    await expect.element(page.getByRole('textbox', { name: 'Radius' })).toHaveFocus()
    await userEvent.keyboard('6{Enter}')
    await userEvent.keyboard('{Tab}')
    expect(values.value).toEqual([6, 6])
    await expect.element(page.getByRole('button', { name: 'Radius: Mixed' })).not.toBeInTheDocument()
  })

  it('keeps a dense trigger 24px tall in a column, as in a row', async () => {
    const column = { style: 'display: flex; flex-direction: column; width: 240px' }
    await mountInApp(() => [
      h('div', column, [h(ColourField, { modelValue: '#2f5bff', label: 'Fill' })]),
      h('div', column, [h(IconPicker, { icons: ['star'], modelValue: 'star', label: 'Icon' })]),
    ])
    for (const name of ['Fill', 'Icon']) {
      const trigger = page.getByRole('button', { name: new RegExp(`^${name}`) }).first()
      await expect.element(trigger).toBeVisible()
      expect(trigger.element().getBoundingClientRect().height).toBe(24)
    }
  })
})
