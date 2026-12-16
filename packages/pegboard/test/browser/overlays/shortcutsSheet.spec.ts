import { describe, expect, it, vi } from 'vite-plus/test'
import { page, userEvent } from 'vite-plus/test/browser'
import { defineComponent, h, ref } from 'vue'
import ShortcutsSheet from '@/components/overlays/ShortcutsSheet/ShortcutsSheet.vue'
import { useKeyBindings } from '@/composables/useKeyBindings'
import { shortcutGroups, useShortcuts } from '@/composables/useShortcuts'
import { mountInApp } from '../mount'

/** The sheet, open and rebindable, over an editor hearing the same shortcuts; its bindings its own, so tests don't share. */
async function mountSheet({ rebindable = true } = {}) {
  const bindings = useKeyBindings(`pegboard:shortcuts:${crypto.randomUUID()}`)
  const open = ref(true)
  const undo = vi.fn()
  const shortcuts = [
    { id: 'undo', keys: ['meta', 'z'], label: 'Undo', run: undo },
    { id: 'palette', keys: ['meta', 'k'], label: 'Every command', run: () => {} },
    { keys: ['space'], label: 'Pan', run: () => {} },
  ]
  const Editor = defineComponent({
    setup() {
      useShortcuts(shortcuts, { bindings })
      return () =>
        h(ShortcutsSheet, {
          open: open.value,
          'onUpdate:open': (next) => (open.value = next),
          groups: shortcutGroups(shortcuts),
          rebindable,
          bindings,
        })
    },
  })
  await mountInApp(() => h(Editor))
  return { bindings, open, undo }
}

const changeUndo = () => page.getByRole('button', { name: 'Change the keys for Undo' })

describe('ShortcutsSheet, rebindable', () => {
  it('records the next keys pressed as a shortcut’s, and the editor hears them', async () => {
    const { bindings, undo } = await mountSheet()
    await changeUndo().click()
    await expect.element(page.getByRole('button', { name: /Press the new keys for Undo/ })).toHaveFocus()
    await userEvent.keyboard('{Alt>}u{/Alt}')
    expect(bindings.keysOf({ id: 'undo', keys: ['meta', 'z'] })).toEqual(['alt', 'u'])
    await expect.element(changeUndo()).toHaveFocus()
    expect(undo).not.toHaveBeenCalled()

    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'u', code: 'KeyU', altKey: true, cancelable: true }))
    expect(undo).toHaveBeenCalledTimes(1)
  })

  it('cancels on Escape, keeping its keys and the dialog open', async () => {
    const { bindings, open } = await mountSheet()
    await changeUndo().click()
    await userEvent.keyboard('{Escape}')
    await expect.element(changeUndo()).toBeVisible()
    expect([bindings.isRebound('undo'), open.value]).toEqual([false, true])
  })

  it('shows a clash with another shortcut, and keeps listening', async () => {
    const { bindings } = await mountSheet()
    await changeUndo().click()
    await userEvent.keyboard('{Control>}k{/Control}')
    await expect.element(page.getByText(/is already Every command/)).toBeVisible()
    expect(bindings.isRebound('undo')).toBe(false)
    await userEvent.keyboard('{Control>}u{/Control}')
    expect(bindings.keysOf({ id: 'undo', keys: [] })).toEqual(['meta', 'u'])
    await expect.element(page.getByText(/is already/)).not.toBeInTheDocument()
  })

  it('puts a shortcut’s own keys back, one or all', async () => {
    const { bindings } = await mountSheet()
    bindings.rebind('undo', ['meta', 'u'])
    bindings.rebind('palette', ['meta', 'p'])
    await page.getByRole('button', { name: 'Put back Undo’s own keys' }).click()
    expect([bindings.isRebound('undo'), bindings.isRebound('palette')]).toEqual([false, true])
    await page.getByRole('button', { name: 'Put back every shortcut’s own keys' }).click()
    expect(bindings.isRebound('palette')).toBe(false)
  })

  it('offers nothing to change unless it’s rebindable, or for a shortcut with no id', async () => {
    await mountSheet({ rebindable: false })
    await expect.element(page.getByText('Undo')).toBeVisible()
    expect(document.querySelectorAll('.shortcuts-sheet-record')).toHaveLength(0)
  })
})
