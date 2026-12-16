import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h, ref, type VNode } from 'vue'
import BaseButton from '@/components/base/BaseButton/BaseButton.vue'
import BaseDropdownMenu from '@/components/base/BaseDropdownMenu/BaseDropdownMenu.vue'
import BaseModal from '@/components/base/BaseModal/BaseModal.vue'
import BasePopover from '@/components/base/BasePopover/BasePopover.vue'
import BaseSelect from '@/components/base/BaseSelect/BaseSelect.vue'
import BaseTooltip from '@/components/base/BaseTooltip/BaseTooltip.vue'
import ColourSwatch from '@/components/fields/ColourSwatch/ColourSwatch.vue'
import { useShortcuts } from '@/composables/useShortcuts'
import { mountInApp } from '../mount'

/** An editor whose Escape deselects, heard before the menus and popovers inside it are, as an app's is. */
async function mountEditor(view: () => VNode | VNode[]) {
  const deselect = vi.fn()
  const Editor = defineComponent({
    setup(_, { slots }) {
      useShortcuts([{ keys: ['escape'], run: deselect }])
      return () => slots.default?.()
    },
  })
  await mountInApp(() => h(Editor, null, view))
  return deselect
}

const bodyClickable = () => getComputedStyle(document.body).pointerEvents !== 'none'

describe('An editor’s Escape beside what’s open over it', () => {
  it('leaves a menu’s Escape to the menu, which closes and leaves the page clickable', async () => {
    const clicked = vi.fn()
    const deselect = await mountEditor(() => [
      h(BaseDropdownMenu, { items: [{ label: 'Move to the end' }] }, () => h(BaseButton, { label: 'Move' })),
      h('button', { onClick: clicked }, 'On the page'),
    ])
    await page.getByRole('button', { name: 'Move' }).click()
    await expect.element(page.getByRole('menu')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('menu')).not.toBeInTheDocument()
    expect(deselect).not.toHaveBeenCalled()
    await expect.element(page.getByRole('button', { name: 'Move' })).toHaveFocus()
    await expect.poll(bodyClickable).toBe(true)
    await page.getByRole('button', { name: 'On the page' }).click()
    expect(clicked).toHaveBeenCalledOnce()
    await userEvent.keyboard('{Escape}')
    expect(deselect).toHaveBeenCalledOnce()
  })

  it('leaves a popover’s Escape to the popover', async () => {
    const deselect = await mountEditor(() => h(BasePopover, null, { default: () => h('button', 'Variants'), content: () => h('p', 'The variants') }))
    await page.getByRole('button', { name: 'Variants' }).click()
    await expect.element(page.getByText('The variants')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByText('The variants')).not.toBeInTheDocument()
    expect(deselect).not.toHaveBeenCalled()
  })

  it('closes a select’s list alone inside a popover that stays, the next Escape the editor’s', async () => {
    const deselect = await mountEditor(() =>
      h(
        BasePopover,
        { dismissible: false },
        {
          default: () => h('button', 'Slot'),
          content: () =>
            h(BaseSelect, {
              items: [
                { label: 'Fill', value: 'fill' },
                { label: 'Fit', value: 'fit' },
              ],
              modelValue: 'fill',
              'aria-label': 'Mode',
            }),
        },
      ),
    )
    await page.getByRole('button', { name: 'Slot' }).click()
    await page.getByRole('combobox', { name: 'Mode' }).click()
    await expect.element(page.getByRole('listbox')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('listbox')).not.toBeInTheDocument()
    await expect.element(page.getByRole('combobox', { name: 'Mode' })).toBeVisible()
    expect(deselect).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    expect(deselect).toHaveBeenCalledOnce()
  })

  it('closes a colour picker on one Escape, no tooltip shown as it opens taking it', async () => {
    const deselect = await mountEditor(() => h(ColourSwatch, { modelValue: 'red', swatches: ['red', 'blue'], label: 'Fill' }))
    await page.getByRole('button', { name: 'Fill' }).click()
    await expect.element(page.getByRole('button', { name: 'blue' })).toBeVisible()
    expect(document.querySelector('[role="tooltip"]')).toBeNull()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('button', { name: 'blue' })).not.toBeInTheDocument()
    expect(deselect).not.toHaveBeenCalled()
  })

  it('leaves a dialog’s Escape to it, unless it stays open', async () => {
    const open = ref(true)
    const deselect = await mountEditor(() => [
      h(BaseModal, { open: open.value, 'onUpdate:open': (next?: boolean) => (open.value = !!next), title: 'Rename' }),
      h(BaseModal, { open: !open.value, title: 'Saving', dismissible: false }),
    ])
    await expect.element(page.getByRole('dialog', { name: 'Rename' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(page.getByRole('dialog', { name: 'Saving' })).toBeVisible()
    expect(deselect).not.toHaveBeenCalled()
    await userEvent.keyboard('{Escape}')
    expect(deselect).toHaveBeenCalledOnce()
  })

  it('runs with nothing open, or only a tooltip', async () => {
    const deselect = await mountEditor(() => h(BaseTooltip, { text: 'Undo', delayDuration: 0 }, () => h(BaseButton, { label: 'Undo' })))
    await userEvent.keyboard('{Escape}')
    expect(deselect).toHaveBeenCalledOnce()
    await page.getByRole('button', { name: 'Undo' }).hover()
    await expect.element(page.getByRole('tooltip', { name: 'Undo' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    expect(deselect).toHaveBeenCalledTimes(2)
  })
})
