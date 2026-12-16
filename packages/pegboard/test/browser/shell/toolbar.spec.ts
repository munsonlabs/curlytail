import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { h, ref } from 'vue'
import EditorToolbar from '@/components/shell/EditorToolbar/EditorToolbar.vue'
import EditorToolbarButton from '@/components/shell/EditorToolbar/EditorToolbarButton.vue'
import EditorToolbarSeparator from '@/components/shell/EditorToolbar/EditorToolbarSeparator.vue'
import EditorToolbarToggles from '@/components/shell/EditorToolbar/EditorToolbarToggles.vue'
import { mountInApp } from '../mount'

const TOOLS = [
  { value: 'select', label: 'Select', icon: 'i-lucide-mouse-pointer-2' },
  { value: 'hand', label: 'Pan', icon: 'i-lucide-hand' },
]
const MARKS = [
  { value: 'bold', label: 'Bold', icon: 'i-lucide-bold' },
  { value: 'italic', label: 'Italic', icon: 'i-lucide-italic' },
]

async function mountToolbar(orientation: 'horizontal' | 'vertical' = 'horizontal') {
  const tool = ref<string | string[]>('select')
  const marks = ref<string | string[]>([])
  const undo = vi.fn()
  await mountInApp(() =>
    h(EditorToolbar, { label: 'Editing', orientation }, () => [
      h(EditorToolbarToggles, {
        items: TOOLS,
        label: 'Tools',
        modelValue: tool.value,
        'onUpdate:modelValue': (next?: string | string[]) => (tool.value = next!),
      }),
      h(EditorToolbarSeparator),
      h(EditorToolbarToggles, {
        items: MARKS,
        type: 'multiple',
        label: 'Marks',
        modelValue: marks.value,
        'onUpdate:modelValue': (next?: string | string[]) => (marks.value = next!),
      }),
      h(EditorToolbarButton, { label: 'Redo', icon: 'i-lucide-redo-2', disabled: true }),
      h(EditorToolbarButton, { label: 'Undo', icon: 'i-lucide-undo-2', onClick: undo }),
    ]),
  )
  return { tool, marks, undo }
}

describe('EditorToolbar', () => {
  it('is one stop for Tab, where it was last, the arrows moving along it past what’s disabled', async () => {
    const { undo } = await mountToolbar()
    await expect.element(page.getByRole('toolbar', { name: 'Editing' })).toBeVisible()
    const buttonTabStops = () => [...document.querySelectorAll('[role="toolbar"] button')].filter((button) => button.getAttribute('tabindex') === '0')
    page.getByRole('button', { name: 'Select' }).element().focus()
    await userEvent.keyboard('{ArrowRight}{ArrowRight}{ArrowRight}{ArrowRight}')
    await expect.element(page.getByRole('button', { name: 'Undo' })).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    expect(undo).toHaveBeenCalledOnce()
    expect(buttonTabStops()).toEqual([page.getByRole('button', { name: 'Undo' }).element()])
    await userEvent.keyboard('{ArrowRight}')
    await expect.element(page.getByRole('button', { name: 'Select' })).toHaveFocus()
  })

  it('keeps one tool pressed, and turns each mark on and off', async () => {
    const { tool, marks } = await mountToolbar()
    await page.getByRole('button', { name: 'Pan' }).click()
    expect(tool.value).toBe('hand')
    await page.getByRole('button', { name: 'Pan' }).click()
    expect(tool.value).toBe('hand')
    await expect.element(page.getByRole('button', { name: 'Pan' })).toHaveAttribute('data-variant', 'solid')
    await page.getByRole('button', { name: 'Bold' }).click()
    await page.getByRole('button', { name: 'Italic' }).click()
    await page.getByRole('button', { name: 'Bold' }).click()
    expect(marks.value).toEqual(['italic'])
  })

  it('runs down a side with the up and down arrows when vertical', async () => {
    await mountToolbar('vertical')
    page.getByRole('button', { name: 'Select' }).element().focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('button', { name: 'Pan' })).toHaveFocus()
    await expect.element(page.getByRole('toolbar')).toHaveAttribute('aria-orientation', 'vertical')
  })
})
